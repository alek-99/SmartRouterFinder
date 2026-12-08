import { haversineMeters } from "./haversine";
import { MinHeap } from "./heap";
import type { RoadGraph } from "./graph";
import { serverEnv } from "@/lib/env";

export interface AStarOptions {
  maxNodesExplored?: number;
  defaultSpeedKmh?: number;
}

export interface AStarResult {
  found: boolean;
  distanceM: number;
  durationS: number;
  nodesExplored: number;
  computeMs: number;
  coordinates: [number, number][]; // GeoJSON [lng, lat]
  nodeIds: number[];
}

interface QueueEntry {
  nodeId: number;
  f: number;
  g: number;
}

/**
 * Execute A* shortest path search on the road graph:
 * f(n) = g(n) + h(n)
 * where g(n) is actual road distance in metres and h(n) is admissible Haversine distance to goal.
 */
export function findShortestPathAStar(
  graph: RoadGraph,
  startNodeId: number,
  goalNodeId: number,
  options: AStarOptions = {}
): AStarResult {
  const startMs = performance.now();
  const maxNodes =
    options.maxNodesExplored ?? serverEnv.astarMaxNodesExplored;
  const defaultSpeedKmh =
    options.defaultSpeedKmh ?? serverEnv.astarDefaultSpeedKmh;

  const startNode = graph.nodes.get(startNodeId);
  const goalNode = graph.nodes.get(goalNodeId);

  if (!startNode || !goalNode) {
    return {
      found: false,
      distanceM: 0,
      durationS: 0,
      nodesExplored: 0,
      computeMs: Math.round(performance.now() - startMs),
      coordinates: [],
      nodeIds: [],
    };
  }

  if (startNodeId === goalNodeId) {
    return {
      found: true,
      distanceM: 0,
      durationS: 0,
      nodesExplored: 1,
      computeMs: Math.max(1, Math.round(performance.now() - startMs)),
      coordinates: [[startNode.lng, startNode.lat]],
      nodeIds: [startNodeId],
    };
  }

  const openHeap = new MinHeap<QueueEntry>((a, b) => a.f - b.f);
  const gScore = new Map<number, number>();
  const parent = new Map<number, number>();
  const parentDuration = new Map<number, number>();
  const closed = new Set<number>();

  const initialH = haversineMeters(
    startNode.lat,
    startNode.lng,
    goalNode.lat,
    goalNode.lng
  );
  gScore.set(startNodeId, 0);
  openHeap.push({ nodeId: startNodeId, f: initialH, g: 0 });

  let nodesExplored = 0;

  while (openHeap.size > 0) {
    const current = openHeap.pop()!;

    if (closed.has(current.nodeId)) continue;
    closed.add(current.nodeId);
    nodesExplored++;

    if (current.nodeId === goalNodeId) {
      // Reconstruct path from goal back to start
      const nodeIds: number[] = [];
      const coordinates: [number, number][] = [];
      let totalDurationS = 0;

      let cursor: number | undefined = goalNodeId;
      while (cursor !== undefined) {
        nodeIds.push(cursor);
        const node = graph.nodes.get(cursor)!;
        coordinates.push([node.lng, node.lat]);
        totalDurationS += parentDuration.get(cursor) ?? 0;
        cursor = parent.get(cursor);
      }

      nodeIds.reverse();
      coordinates.reverse();

      return {
        found: true,
        distanceM: Math.round(current.g),
        durationS: Math.round(totalDurationS),
        nodesExplored,
        computeMs: Math.max(1, Math.round(performance.now() - startMs)),
        coordinates,
        nodeIds,
      };
    }

    if (nodesExplored >= maxNodes) {
      break;
    }

    const neighbors = graph.adj.get(current.nodeId);
    if (!neighbors) continue;

    for (const edge of neighbors) {
      if (closed.has(edge.to)) continue;

      const tentativeG = current.g + edge.distanceM;
      const prevBestG = gScore.get(edge.to);

      if (prevBestG === undefined || tentativeG < prevBestG) {
        const neighborNode = graph.nodes.get(edge.to);
        if (!neighborNode) continue;

        gScore.set(edge.to, tentativeG);
        parent.set(edge.to, current.nodeId);

        const speedMps = ((edge.maxSpeedKmh || defaultSpeedKmh) * 1000) / 3600;
        parentDuration.set(edge.to, edge.distanceM / speedMps);

        const h = haversineMeters(
          neighborNode.lat,
          neighborNode.lng,
          goalNode.lat,
          goalNode.lng
        );

        openHeap.push({
          nodeId: edge.to,
          g: tentativeG,
          f: tentativeG + h,
        });
      }
    }
  }

  return {
    found: false,
    distanceM: 0,
    durationS: 0,
    nodesExplored,
    computeMs: Math.max(1, Math.round(performance.now() - startMs)),
    coordinates: [],
    nodeIds: [],
  };
}
