import { NextRequest } from "next/server";
import { createAdminClient } from "@/lib/supabase/client";
import { jsonError, jsonOk } from "@/lib/security/http";

export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const q = sp.get("q")?.trim() || "";
  const category = sp.get("category")?.trim() || "";
  const city = sp.get("city")?.trim() || "";
  const page = Math.max(1, Number.parseInt(sp.get("page") || "1", 10) || 1);
  const limit = Math.min(
    50,
    Math.max(1, Number.parseInt(sp.get("limit") || "24", 10) || 24)
  );
  const offset = (page - 1) * limit;

  try {

    const db = createAdminClient();

    let categoryId: number | null = null;
    if (category) {
      const { data: cat } = await db
        .from("categories")
        .select("id")
        .eq("slug", category)
        .maybeSingle();
      if (cat) {
        categoryId = cat.id;
      } else if (/^\d+$/.test(category)) {
        categoryId = Number(category);
      } else {
        return jsonOk({ items: [], total: 0, page, limit });
      }
    }

    let query = db
      .from("destinations")
      .select(
        "id, name, slug, description, category_id, city, address, latitude, longitude, open_hours, ticket_price, cover_url, is_published, created_at, updated_at, categories(id, name, slug)",
        { count: "exact" }
      )
      .eq("is_published", true)
      .order("created_at", { ascending: false })
      .range(offset, offset + limit - 1);

    if (categoryId !== null) {
      query = query.eq("category_id", categoryId);
    }
    if (city) {
      query = query.ilike("city", `%${city}%`);
    }
    if (q) {
      query = query.or(
        `name.ilike.%${q}%,description.ilike.%${q}%,city.ilike.%${q}%,address.ilike.%${q}%`
      );
    }

    const { data, count, error } = await query;
    if (error) {
      return jsonError(`Gagal memuat wisata: ${error.message}`, 500);
    }

    // Fetch rating summaries
    const ids = (data ?? []).map((d) => d.id);
    const ratingMap = new Map<string, { avg_stars: number; total: number }>();
    if (ids.length > 0) {
      const { data: summaries } = await db
        .from("destination_rating_summary")
        .select("destination_id, avg_stars, total")
        .in("destination_id", ids);

      for (const s of summaries ?? []) {
        ratingMap.set(s.destination_id, {
          avg_stars: Number(s.avg_stars),
          total: Number(s.total),
        });
      }
    }

    const items = (data ?? []).map((row) => {
      const summary = ratingMap.get(row.id);
      return {
        ...row,
        category: Array.isArray(row.categories)
          ? row.categories[0] ?? null
          : row.categories ?? null,
        avg_stars: summary?.avg_stars ?? null,
        total_ratings: summary?.total ?? 0,
      };
    });

    return jsonOk({
      items,
      total: count ?? items.length,
      page,
      limit,
    });
  } catch (err) {
    console.error("GET /api/destinations error:", err);
    return jsonError("Terjadi kesalahan saat memuat daftar wisata.", 500);
  }
}
