import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/client";
import { requireAdminApi } from "@/lib/auth/api-guard";
import { jsonError, jsonOk } from "@/lib/security/http";

const DestinationSchema = z.object({
  name: z.string().trim().min(2, "Nama wisata minimal 2 karakter.").max(150),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(160)
    .regex(/^[a-z0-9-]+$/, "Slug hanya boleh huruf kecil, angka, dan tanda hubung."),
  description: z.string().trim().max(5000).optional().nullable(),
  category_id: z.number().int().positive().optional().nullable(),
  city: z.string().trim().max(100).optional().nullable(),
  address: z.string().trim().max(500).optional().nullable(),
  latitude: z.number().finite().min(-90).max(90),
  longitude: z.number().finite().min(-180).max(180),
  open_hours: z.string().trim().max(120).optional().nullable(),
  ticket_price: z.string().trim().max(120).optional().nullable(),
  cover_url: z.string().trim().max(1000).optional().nullable(),
  is_published: z.boolean().optional().default(true),
  gallery: z
    .array(
      z.object({
        image_url: z.string().trim().min(1),
        caption: z.string().trim().max(200).optional().nullable(),
      })
    )
    .optional(),
});

export async function GET() {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  try {
    const db = createAdminClient();
    const { data, error } = await db
      .from("destinations")
      .select(
        "id, name, slug, description, category_id, city, address, latitude, longitude, open_hours, ticket_price, cover_url, is_published, created_at, updated_at, categories(id, name, slug)"
      )
      .order("created_at", { ascending: false });

    if (error) {
      return jsonError(`Gagal memuat wisata: ${error.message}`, 500);
    }

    const items = (data ?? []).map((row) => ({
      ...row,
      category: Array.isArray(row.categories)
        ? row.categories[0] ?? null
        : row.categories ?? null,
    }));

    return jsonOk({ items });
  } catch (err) {
    console.error("GET /api/admin/destinations error:", err);
    return jsonError("Gagal memuat daftar wisata.", 500);
  }
}

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Body request tidak valid.", 400);
  }

  const parsed = DestinationSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(
      parsed.error.issues[0]?.message || "Data wisata tidak valid.",
      400
    );
  }

  const { gallery, ...destPayload } = parsed.data;

  try {
    const db = createAdminClient();
    const { data, error } = await db
      .from("destinations")
      .insert(destPayload)
      .select("*")
      .single();

    if (error) {
      return jsonError(`Gagal menambah wisata: ${error.message}`, 400);
    }

    if (gallery && gallery.length > 0) {
      await db.from("destination_images").insert(
        gallery.map((img, idx) => ({
          destination_id: data.id,
          image_url: img.image_url,
          caption: img.caption || null,
          sort_order: idx,
        }))
      );
    }

    return jsonOk({ item: data }, 201);
  } catch (err) {
    console.error("POST /api/admin/destinations error:", err);
    return jsonError("Gagal menambah wisata.", 500);
  }
}
