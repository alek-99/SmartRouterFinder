import { createAdminClient } from "@/lib/supabase/client";
import type { Category, Destination, DestinationImage, Rating, VisitorMessage } from "@/types";

export async function getPublicCategories(): Promise<Category[]> {
  try {
    const db = createAdminClient();
    const { data } = await db
      .from("categories")
      .select("id, name, slug")
      .order("name");
    return (data ?? []) as Category[];
  } catch {
    return [];
  }
}

export async function getPublicDestinations(): Promise<Destination[]> {
  try {
    const db = createAdminClient();
    const { data, error } = await db
      .from("destinations")
      .select(
        "id, name, slug, description, category_id, city, address, latitude, longitude, open_hours, ticket_price, cover_url, is_published, created_at, updated_at, categories(id, name, slug)"
      )
      .eq("is_published", true)
      .order("created_at", { ascending: false });

    if (error || !data) return [];

    const ids = data.map((d) => d.id);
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

    return data.map((row) => {
      const summary = ratingMap.get(row.id);
      return {
        ...row,
        category: Array.isArray(row.categories)
          ? (row.categories[0] as Category) ?? null
          : (row.categories as Category | null) ?? null,
        avg_stars: summary?.avg_stars ?? null,
        total_ratings: summary?.total ?? 0,
      } as Destination;
    });
  } catch {
    return [];
  }
}

export async function getDestinationBySlug(slug: string): Promise<{
  destination: Destination | null;
  images: DestinationImage[];
  ratings: Rating[];
}> {
  try {
    const db = createAdminClient();
    const { data: destination } = await db
      .from("destinations")
      .select(
        "id, name, slug, description, category_id, city, address, latitude, longitude, open_hours, ticket_price, cover_url, is_published, created_at, updated_at, categories(id, name, slug)"
      )
      .eq("slug", slug)
      .eq("is_published", true)
      .maybeSingle();

    if (!destination) {
      return { destination: null, images: [], ratings: [] };
    }

    const [{ data: images }, { data: ratings }, { data: summary }] =
      await Promise.all([
        db
          .from("destination_images")
          .select("id, destination_id, image_url, caption, sort_order")
          .eq("destination_id", destination.id)
          .order("sort_order"),
        db
          .from("ratings")
          .select("id, destination_id, visitor_name, stars, review, is_visible, created_at")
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

    return {
      destination: {
        ...destination,
        category: Array.isArray(destination.categories)
          ? (destination.categories[0] as Category) ?? null
          : (destination.categories as Category | null) ?? null,
        avg_stars: summary ? Number(summary.avg_stars) : null,
        total_ratings: summary ? Number(summary.total) : 0,
      } as Destination,
      images: (images ?? []) as DestinationImage[],
      ratings: (ratings ?? []) as Rating[],
    };
  } catch {
    return { destination: null, images: [], ratings: [] };
  }
}

export async function getPublicTestimonials(): Promise<
  Pick<VisitorMessage, "id" | "name" | "message" | "created_at">[]
> {
  try {
    const db = createAdminClient();
    const { data } = await db
      .from("messages")
      .select("id, name, message, created_at")
      .eq("show_as_testimonial", true)
      .order("created_at", { ascending: false })
      .limit(6);
    return (data ?? []) as Pick<
      VisitorMessage,
      "id" | "name" | "message" | "created_at"
    >[];
  } catch {
    return [];
  }
}

export async function getSiteSettings(): Promise<Record<string, string>> {
  try {
    const db = createAdminClient();
    const { data } = await db.from("site_settings").select("key, value");
    const map: Record<string, string> = {};
    for (const r of data ?? []) {
      if (r.key) map[r.key] = r.value ?? "";
    }
    return map;
  } catch {
    return {};
  }
}
