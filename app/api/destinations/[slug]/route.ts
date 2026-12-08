import { createAdminClient } from "@/lib/supabase/client";
import { jsonError, jsonOk } from "@/lib/security/http";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    if (!slug || typeof slug !== "string") {
      return jsonError("Slug wisata tidak valid.", 400);
    }

    const db = createAdminClient();
    const { data: destination, error } = await db
      .from("destinations")
      .select(
        "id, name, slug, description, category_id, city, address, latitude, longitude, open_hours, ticket_price, cover_url, is_published, created_at, updated_at, categories(id, name, slug)"
      )
      .eq("slug", slug)
      .eq("is_published", true)
      .maybeSingle();

    if (error) {
      return jsonError(`Gagal memuat detail wisata: ${error.message}`, 500);
    }
    if (!destination) {
      return jsonError("Wisata tidak ditemukan.", 404);
    }

    const [{ data: images }, { data: ratings }, { data: summary }] =
      await Promise.all([
        db
          .from("destination_images")
          .select("id, destination_id, image_url, caption, sort_order")
          .eq("destination_id", destination.id)
          .order("sort_order", { ascending: true }),
        db
          .from("ratings")
          .select("id, destination_id, visitor_name, stars, review, created_at")
          .eq("destination_id", destination.id)
          .eq("is_visible", true)
          .order("created_at", { ascending: false })
          .limit(30),
        db
          .from("destination_rating_summary")
          .select("avg_stars, total")
          .eq("destination_id", destination.id)
          .maybeSingle(),
      ]);

    return jsonOk({
      destination: {
        ...destination,
        category: Array.isArray(destination.categories)
          ? destination.categories[0] ?? null
          : destination.categories ?? null,
        avg_stars: summary ? Number(summary.avg_stars) : null,
        total_ratings: summary ? Number(summary.total) : 0,
      },
      images: images ?? [],
      ratings: ratings ?? [],
    });
  } catch (err) {
    console.error("GET /api/destinations/[slug] error:", err);
    return jsonError("Gagal memuat detail wisata.", 500);
  }
}
