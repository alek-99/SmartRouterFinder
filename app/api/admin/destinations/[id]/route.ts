import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/client";
import { requireAdminApi } from "@/lib/auth/api-guard";
import { jsonError, jsonOk } from "@/lib/security/http";

const UpdateDestinationSchema = z.object({
  name: z.string().trim().min(2).max(150).optional(),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(160)
    .regex(/^[a-z0-9-]+$/)
    .optional(),
  description: z.string().trim().max(5000).optional().nullable(),
  category_id: z.number().int().positive().optional().nullable(),
  city: z.string().trim().max(100).optional().nullable(),
  address: z.string().trim().max(500).optional().nullable(),
  latitude: z.number().finite().min(-90).max(90).optional(),
  longitude: z.number().finite().min(-180).max(180).optional(),
  open_hours: z.string().trim().max(120).optional().nullable(),
  ticket_price: z.string().trim().max(120).optional().nullable(),
  cover_url: z.string().trim().max(1000).optional().nullable(),
  is_published: z.boolean().optional(),
  gallery: z
    .array(
      z.object({
        image_url: z.string().trim().min(1),
        caption: z.string().trim().max(200).optional().nullable(),
      })
    )
    .optional(),
});

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const db = createAdminClient();
  const [{ data: item, error }, { data: images }] = await Promise.all([
    db.from("destinations").select("*").eq("id", id).maybeSingle(),
    db
      .from("destination_images")
      .select("id, image_url, caption, sort_order")
      .eq("destination_id", id)
      .order("sort_order"),
  ]);

  if (error) return jsonError(error.message, 500);
  if (!item) return jsonError("Wisata tidak ditemukan.", 404);
  return jsonOk({ item, images: images ?? [] });
}

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Body request tidak valid.", 400);
  }

  const parsed = UpdateDestinationSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(
      parsed.error.issues[0]?.message || "Data update tidak valid.",
      400
    );
  }

  const { gallery, ...updates } = parsed.data;
  try {
    const db = createAdminClient();
    const { data, error } = await db
      .from("destinations")
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq("id", id)
      .select("*")
      .single();

    if (error) {
      return jsonError(`Gagal memperbarui wisata: ${error.message}`, 400);
    }

    if (gallery !== undefined) {
      await db.from("destination_images").delete().eq("destination_id", id);
      if (gallery.length > 0) {
        await db.from("destination_images").insert(
          gallery.map((img, idx) => ({
            destination_id: id,
            image_url: img.image_url,
            caption: img.caption || null,
            sort_order: idx,
          }))
        );
      }
    }

    return jsonOk({ item: data });
  } catch (err) {
    console.error("PUT /api/admin/destinations/[id] error:", err);
    return jsonError("Gagal memperbarui wisata.", 500);
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  try {
    const db = createAdminClient();
    const { error } = await db.from("destinations").delete().eq("id", id);
    if (error) {
      return jsonError(`Gagal menghapus wisata: ${error.message}`, 400);
    }
    return jsonOk({ deleted: true });
  } catch (err) {
    console.error("DELETE /api/admin/destinations/[id] error:", err);
    return jsonError("Gagal menghapus wisata.", 500);
  }
}
