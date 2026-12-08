import { createAdminClient } from "@/lib/supabase/client";
import { requireAdminApi } from "@/lib/auth/api-guard";
import { jsonError, jsonOk } from "@/lib/security/http";

export async function GET() {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  try {
    const db = createAdminClient();

    const [
      { count: totalDestinations },
      { count: publishedDestinations },
      { count: totalSearches },
      { count: unreadMessages },
      { count: totalNodes },
      { count: totalEdges },
      { data: ratingsData },
      { data: recentSearches },
    ] = await Promise.all([
      db.from("destinations").select("*", { count: "exact", head: true }),
      db
        .from("destinations")
        .select("*", { count: "exact", head: true })
        .eq("is_published", true),
      db.from("route_searches").select("*", { count: "exact", head: true }),
      db
        .from("messages")
        .select("*", { count: "exact", head: true })
        .eq("is_read", false),
      db.from("road_nodes").select("*", { count: "exact", head: true }),
      db.from("road_edges").select("*", { count: "exact", head: true }),
      db.from("ratings").select("stars").eq("is_visible", true),
      db
        .from("route_searches")
        .select("destination_id, status, compute_ms, nodes_explored, created_at, destinations(name)")
        .order("created_at", { ascending: false })
        .limit(500),
    ]);

    const visibleStars = ratingsData ?? [];
    const avgRating =
      visibleStars.length > 0
        ? Math.round(
            (visibleStars.reduce((s, r) => s + Number(r.stars), 0) /
              visibleStars.length) *
              10
          ) / 10
        : 0;

    // Daily searches for the last 14 days
    const dailyMap = new Map<string, { date: string; total: number; success: number }>();
    const today = new Date();
    for (let i = 13; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const iso = d.toISOString().slice(0, 10);
      dailyMap.set(iso, {
        date: d.toLocaleDateString("id-ID", { day: "2-digit", month: "short" }),
        total: 0,
        success: 0,
      });
    }

    const topDestMap = new Map<string, { name: string; count: number }>();

    for (const s of recentSearches ?? []) {
      const iso = String(s.created_at).slice(0, 10);
      const bucket = dailyMap.get(iso);
      if (bucket) {
        bucket.total += 1;
        if (s.status === "success") bucket.success += 1;
      }

      if (s.destination_id) {
        const destObj = Array.isArray(s.destinations)
          ? s.destinations[0]
          : s.destinations;
        const name = (destObj as { name?: string } | null)?.name || "Lainnya";
        const prev = topDestMap.get(s.destination_id) ?? { name, count: 0 };
        prev.count += 1;
        topDestMap.set(s.destination_id, prev);
      }
    }

    const topDestinations = Array.from(topDestMap.values())
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);

    return jsonOk({
      summary: {
        totalDestinations: totalDestinations ?? 0,
        publishedDestinations: publishedDestinations ?? 0,
        totalSearches: totalSearches ?? 0,
        avgRating,
        totalRatings: visibleStars.length,
        unreadMessages: unreadMessages ?? 0,
        totalNodes: totalNodes ?? 0,
        totalEdges: totalEdges ?? 0,
      },
      dailyChart: Array.from(dailyMap.values()),
      topDestinations,
    });
  } catch (err) {
    console.error("GET /api/admin/stats error:", err);
    return jsonError("Gagal memuat statistik dashboard.", 500);
  }
}
