import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/client";
import { requireAdminApi } from "@/lib/auth/api-guard";
import { jsonError, jsonOk } from "@/lib/security/http";

export async function PATCH(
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
    return jsonError("Body tidak valid.", 400);
  }

  const parsed = z.object({ is_visible: z.boolean() }).safeParse(body);
  if (!parsed.success) return jsonError("Parameter tidak valid.", 400);

  const db = createAdminClient();
  const { data, error } = await db
    .from("ratings")
    .update({ is_visible: parsed.data.is_visible })
    .eq("id", id)
    .select("*")
    .single();

  if (error) return jsonError(error.message, 400);
  return jsonOk({ item: data });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const db = createAdminClient();
  const { error } = await db.from("ratings").delete().eq("id", id);
  if (error) return jsonError(error.message, 400);
  return jsonOk({ deleted: true });
}
