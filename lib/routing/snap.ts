import { haversineMeters } from "./haversine";
import { getSpatialKey, type GraphNode, type RoadGraph } from "./graph";

export interface SnapResult {
  node: GraphNode;
  distanceM: number;
}

/**
 * Snap a WGS84 coordinate to the nearest connected road graph node within maxDistanceM.
 * Uses the spatial grid index first, then expands ring radius if needed.
 */
export function snapToNearestNode(
  lat: number,
  lng: number,
  graph: RoadGraph,
  maxDistanceM: number
): SnapResult | null {
  if (graph.nodeCount === 0) return null;

  const [baseLatIdx, baseLngIdx] = getSpatialKey(lat, lng)
    .split(":")
    .map(Number);

  // Search up to 3 grid rings (~6.6 km max radius) to guarantee finding nodes within maxDistanceM
  const maxRing = Math.max(2, Math.ceil(maxDistanceM / 2000) + 1);
  let bestNode: GraphNode | null = null;
  let bestDist = Infinity;

  for (let ring = 0; ring <= maxRing; ring++) {
    for (let dLat = -ring; dLat <= ring; dLat++) {
      for (let dLng = -ring; dLng <= ring; dLng++) {
        if (
          ring > 0 &&
          Math.abs(dLat) < ring &&
          Math.abs(dLng) < ring
        ) {
          continue;
        }
        const bucket = graph.spatialBuckets.get(
          `${baseLatIdx + dLat}:${baseLngIdx + dLng}`
        );
        if (!bucket) continue;

        for (const nodeId of bucket) {
          // Prefer nodes that actually have outgoing edges
          const edges = graph.adj.get(nodeId);
          if (!edges || edges.length === 0) continue;

          const node = graph.nodes.get(nodeId);
          if (!node) continue;

          const dist = haversineMeters(lat, lng, node.lat, node.lng);
          if (dist < bestDist) {
            bestDist = dist;
            bestNode = node;
          }
        }
      }
    }

    // Early exit once we already found a node well inside the current ring
    if (bestNode && bestDist <= (ring + 0.5) * 1800) {
      break;
    }
  }

  if (!bestNode || bestDist > maxDistanceM) {
    return null;
  }

  return { node: bestNode, distanceM: bestDist };
}
