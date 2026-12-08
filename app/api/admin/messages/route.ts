import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/client";
import { requireAdminApi } from "@/lib/auth/api-guard";
import { jsonError, jsonOk } from "@/lib/security/http";

const PatchMessageSchema = z.object({
  id: z.string().uuid(),
  is_read: z.boolean().optional(),
  show_as_testimonial: z.boolean().optional(),
  admin_note: z.string().trim().max(500).optional().nullable(),
});

export async function GET() {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  try {
    const db = createAdminClient();
    const { data, error } = await db
      .from("messages")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) return jsonError(error.message, 500);
    return jsonOk({ items: data ?? [] });
  } catch (err) {
    console.error("GET /api/admin/messages error:", err);
    return jsonError("Gagal memuat pesan.", 500);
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

  const parsed = PatchMessageSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError("Data pembaruan pesan tidak valid.", 400);
  }

  const { id, ...updates } = parsed.data;
  try {
    const db = createAdminClient();
    const { data, error } = await db
      .from("messages")
      .update(updates)
      .eq("id", id)
      .select("*")
      .single();

    if (error) return jsonError(error.message, 400);
    return jsonOk({ item: data });
  } catch (err) {
    console.error("PATCH /api/admin/messages error:", err);
    return jsonError("Gagal memperbarui pesan.", 500);
  }
}

export async function DELETE(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return jsonError("ID pesan wajib disertakan.", 400);

  try {
    const db = createAdminClient();
    const { error } = await db.from("messages").delete().eq("id", id);
    if (error) return jsonError(error.message, 400);
    return jsonOk({ deleted: true });
  } catch (err) {
    console.error("DELETE /api/admin/messages error:", err);
    return jsonError("Gagal menghapus pesan.", 500);
  }
}
