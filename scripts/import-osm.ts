/**
 * Import Banten road network from Overpass API (OpenStreetMap) into Supabase
 * tables `road_nodes` and `road_edges`.
 *
 * Usage: npx tsx scripts/import-osm.ts   (or node --experimental-strip-types scripts/import-osm.ts)
 */
import fs from "node:fs";
import { createClient } from "@supabase/supabase-js";

function loadEnv() {
  const env: Record<string, string> = {};
  if (!fs.existsSync(".env.local")) return env;
  for (const line of fs.readFileSync(".env.local", "utf8").split(/\r?\n/)) {
    const idx = line.indexOf("=");
    if (idx > 0 && !line.trimStart().startsWith("#")) {
      env[line.slice(0, idx).trim()] = line
        .slice(idx + 1)
        .trim()
        .replace(/^"|"$/g, "");
    }
  }
  return env;
}

function haversineMeters(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6_371_000;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

const DEFAULT_SPEED: Record<string, number> = {
  motorway: 80,
  trunk: 65,
  primary: 55,
  secondary: 45,
  tertiary: 35,
  unclassified: 30,
  residential: 25,
};

interface OverpassNode {
  type: "node";
  id: number;
  lat: number;
  lon: number;
}

interface OverpassWay {
  type: "way";
  id: number;
  nodes: number[];
  tags?: {
    highway?: string;
    maxspeed?: string;
    oneway?: string;
  };
}

async function main() {
  const env = loadEnv();
  const supabaseUrl = env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local");
  }

  const bboxRaw = env.NEXT_PUBLIC_BANTEN_BBOX || "105.0,-7.0,106.8,-5.7";
  const [minLng, minLat, maxLng, maxLat] = bboxRaw.split(",").map(Number);
  // Overpass bbox order is (south, west, north, east) = (minLat, minLng, maxLat, maxLng)
  const bbox = `${minLat},${minLng},${maxLat},${maxLng}`;

  console.log(`Fetching Banten road network from Overpass API for bbox (${bbox})...`);

  // Fetch trunk, primary, secondary, tertiary roads to keep graph compact & fast
  const query = `
    [out:json][timeout:180];
    (
      way["highway"~"^(trunk|primary|secondary|tertiary|trunk_link|primary_link|secondary_link)$"](${bbox});
    );
    (._;>;);
    out body;
  `;

  const res = await fetch("https://overpass-api.de/api/interpreter", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Accept: "application/json",
      "User-Agent": env.NOMINATIM_USER_AGENT || "smart-router-banten/1.0",
    },
    body: new URLSearchParams({ data: query }),
  });

  if (!res.ok) {
    throw new Error(`Overpass API failed: ${res.status} ${await res.text()}`);
  }

  const data = (await res.json()) as {
    elements: Array<OverpassNode | OverpassWay>;
  };

  const nodeMap = new Map<number, OverpassNode>();
  const ways: OverpassWay[] = [];

  for (const el of data.elements) {
    if (el.type === "node") nodeMap.set(el.id, el);
    else if (el.type === "way" && el.nodes.length >= 2) ways.push(el);
  }

  console.log(`Received ${nodeMap.size} nodes and ${ways.length} ways from OSM.`);

  // Keep only nodes referenced by ways
  const usedNodeIds = new Set<number>();
  const edges: Array<{
    from_node: number;
    to_node: number;
    distance_m: number;
    road_class: string;
    max_speed_kmh: number;
    is_oneway: boolean;
  }> = [];

  for (const way of ways) {
    const roadClass = (way.tags?.highway || "tertiary").replace("_link", "");
    const parsedSpeed = way.tags?.maxspeed
      ? parseInt(way.tags.maxspeed, 10)
      : NaN;
    const maxSpeed =
      Number.isFinite(parsedSpeed) && parsedSpeed > 0
        ? parsedSpeed
        : DEFAULT_SPEED[roadClass] || 40;
    const isOneway = way.tags?.oneway === "yes";

    for (let i = 0; i < way.nodes.length - 1; i++) {
      const aId = way.nodes[i];
      const bId = way.nodes[i + 1];
      const a = nodeMap.get(aId);
      const b = nodeMap.get(bId);
      if (!a || !b) continue;

      const dist = haversineMeters(a.lat, a.lon, b.lat, b.lon);
      if (dist <= 0) continue;

      usedNodeIds.add(aId);
      usedNodeIds.add(bId);
      edges.push({
        from_node: aId,
        to_node: bId,
        distance_m: Math.round(dist * 100) / 100,
        road_class: roadClass,
        max_speed_kmh: maxSpeed,
        is_oneway: isOneway,
      });
    }
  }

  const nodes = Array.from(usedNodeIds).map((id) => {
    const n = nodeMap.get(id)!;
    return {
      id: n.id,
      latitude: n.lat,
      longitude: n.lon,
    };
  });

  console.log(`Prepared ${nodes.length} road_nodes and ${edges.length} road_edges.`);

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  // Clear existing graph before fresh import
  console.log("Clearing previous road_edges and road_nodes...");
  await supabase.from("road_edges").delete().neq("id", -1);
  await supabase.from("road_nodes").delete().neq("id", -1);

  const BATCH = 1000;
  for (let i = 0; i < nodes.length; i += BATCH) {
    const slice = nodes.slice(i, i + BATCH);
    const { error } = await supabase.from("road_nodes").upsert(slice, {
      onConflict: "id",
    });
    if (error) throw new Error(`road_nodes upsert error: ${error.message}`);
    if ((i / BATCH) % 5 === 0) {
      console.log(`Inserted nodes: ${Math.min(i + BATCH, nodes.length)} / ${nodes.length}`);
    }
  }

  for (let i = 0; i < edges.length; i += BATCH) {
    const slice = edges.slice(i, i + BATCH);
    const { error } = await supabase.from("road_edges").insert(slice);
    if (error) throw new Error(`road_edges insert error: ${error.message}`);
    if ((i / BATCH) % 5 === 0) {
      console.log(`Inserted edges: ${Math.min(i + BATCH, edges.length)} / ${edges.length}`);
    }
  }

  console.log("OSM Banten road graph import completed successfully!");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
