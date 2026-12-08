import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/client";
import { requireAdminApi } from "@/lib/auth/api-guard";
import { jsonError, jsonOk } from "@/lib/security/http";

const PatchRatingSchema = z.object({
  is_visible: z.boolean(),
});

export async function GET() {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  try {
    const db = createAdminClient();
    const { data, error } = await db
      .from("ratings")
      .select(
        "id, destination_id, visitor_name, stars, review, is_visible, created_at, destinations(name)"
      )
      .order("created_at", { ascending: false });

    if (error) return jsonError(error.message, 500);

    const items = (data ?? []).map((row) => {
      const destObj = Array.isArray(row.destinations)
        ? row.destinations[0]
        : row.destinations;
      return {
        ...row,
        destination_name: (destObj as { name?: string } | null)?.name ?? "-",
      };
    });

    return jsonOk({ items });
  } catch (err) {
    console.error("GET /api/admin/ratings error:", err);
    return jsonError("Gagal memuat data rating.", 500);
  }
}

export async function PATCH(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Body request tidak valid.", 400);
  }

  const parsed = z
    .object({ id: z.string().uuid(), is_visible: z.boolean() })
    .safeParse(body);
  if (!parsed.success) return jsonError("Parameter tidak valid.", 400);

  try {
    const db = createAdminClient();
    const { data, error } = await db
      .from("ratings")
      .update({ is_visible: parsed.data.is_visible })
      .eq("id", parsed.data.id)
      .select("*")
      .single();

    if (error) return jsonError(error.message, 400);
    return jsonOk({ item: data });
  } catch (err) {
    console.error("PATCH /api/admin/ratings error:", err);
    return jsonError("Gagal memperbarui rating.", 500);
  }
}

export async function DELETE(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return jsonError("ID rating wajib disertakan.", 400);

  try {
    const db = createAdminClient();
    const { error } = await db.from("ratings").delete().eq("id", id);
    if (error) return jsonError(error.message, 400);
    return jsonOk({ deleted: true });
  } catch (err) {
    console.error("DELETE /api/admin/ratings error:", err);
    return jsonError("Gagal menghapus rating.", 500);
  }
}

export { PatchRatingSchema };
