import { createAdminClient } from "@/lib/supabase/client";
import { serverEnv } from "@/lib/env";

export interface GraphNode {
  id: number;
  lat: number;
  lng: number;
}

export interface GraphEdge {
  to: number;
  distanceM: number;
  maxSpeedKmh: number;
  roadClass: string | null;
}

export interface RoadGraph {
  nodes: Map<number, GraphNode>;
  adj: Map<number, GraphEdge[]>;
  spatialBuckets: Map<string, number[]>;
  loadedAt: number;
  nodeCount: number;
  edgeCount: number;
}

const BUCKET_DEG = 0.02; // ~2.2 km grid cells for fast nearest-node snap

export function getSpatialKey(lat: number, lng: number): string {
  const latIdx = Math.floor(lat / BUCKET_DEG);
  const lngIdx = Math.floor(lng / BUCKET_DEG);
  return `${latIdx}:${lngIdx}`;
}

let cachedGraph: RoadGraph | null = null;
let inFlightLoad: Promise<RoadGraph> | null = null;

export function invalidateGraphCache() {
  cachedGraph = null;
}

async function fetchAllRows<T>(
  table: string,
  selectCols: string
): Promise<T[]> {
  const admin = createAdminClient();
  const pageSize = 1000;
  let from = 0;
  const rows: T[] = [];

  while (true) {
    const { data, error } = await admin
      .from(table)
      .select(selectCols)
      .range(from, from + pageSize - 1);

    if (error) {
      throw new Error(`Gagal memuat ${table}: ${error.message}`);
    }
    if (!data || data.length === 0) break;

    rows.push(...(data as T[]));
    if (data.length < pageSize) break;
    from += pageSize;
  }

  return rows;
}

async function buildRoadGraph(): Promise<RoadGraph> {
  const [rawNodes, rawEdges] = await Promise.all([
    fetchAllRows<{ id: number; latitude: number; longitude: number }>(
      "road_nodes",
      "id, latitude, longitude"
    ),
    fetchAllRows<{
      from_node: number;
      to_node: number;
      distance_m: number;
      road_class: string | null;
      max_speed_kmh: number | null;
      is_oneway: boolean | null;
    }>(
      "road_edges",
      "from_node, to_node, distance_m, road_class, max_speed_kmh, is_oneway"
    ),
  ]);

  const nodes = new Map<number, GraphNode>();
  const adj = new Map<number, GraphEdge[]>();
  const spatialBuckets = new Map<string, number[]>();

  for (const n of rawNodes) {
    const id = Number(n.id);
    nodes.set(id, { id, lat: n.latitude, lng: n.longitude });
    const key = getSpatialKey(n.latitude, n.longitude);
    const bucket = spatialBuckets.get(key);
    if (bucket) {
      bucket.push(id);
    } else {
      spatialBuckets.set(key, [id]);
    }
  }

  let edgeCount = 0;
  for (const e of rawEdges) {
    const fromId = Number(e.from_node);
    const toId = Number(e.to_node);
    if (!nodes.has(fromId) || !nodes.has(toId)) continue;

    const speed = e.max_speed_kmh && e.max_speed_kmh > 0
      ? e.max_speed_kmh
      : serverEnv.astarDefaultSpeedKmh;

    const forward: GraphEdge = {
      to: toId,
      distanceM: Number(e.distance_m),
      maxSpeedKmh: speed,
      roadClass: e.road_class,
    };
    const list = adj.get(fromId);
    if (list) list.push(forward);
    else adj.set(fromId, [forward]);
    edgeCount++;

    if (!e.is_oneway) {
      const reverse: GraphEdge = {
        to: fromId,
        distanceM: Number(e.distance_m),
        maxSpeedKmh: speed,
        roadClass: e.road_class,
      };
      const revList = adj.get(toId);
      if (revList) revList.push(reverse);
      else adj.set(toId, [reverse]);
    }
  }

  return {
    nodes,
    adj,
    spatialBuckets,
    loadedAt: Date.now(),
    nodeCount: nodes.size,
    edgeCount,
  };
}

export async function loadRoadGraph(): Promise<RoadGraph> {
  const ttlMs = serverEnv.graphCacheTtlSeconds * 1000;
  if (cachedGraph && Date.now() - cachedGraph.loadedAt < ttlMs) {
    return cachedGraph;
  }

  if (inFlightLoad) {
    return inFlightLoad;
  }

  inFlightLoad = buildRoadGraph()
    .then((graph) => {
      cachedGraph = graph;
      return graph;
    })
    .finally(() => {
      inFlightLoad = null;
    });

  return inFlightLoad;
}
