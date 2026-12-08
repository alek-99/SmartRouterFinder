import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/client";
import { requireAdminApi } from "@/lib/auth/api-guard";
import { jsonError, jsonOk } from "@/lib/security/http";

const CategorySchema = z.object({
  name: z.string().trim().min(2).max(60),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(60)
    .regex(/^[a-z0-9-]+$/),
});

export async function GET() {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const db = createAdminClient();
  const { data, error } = await db
    .from("categories")
    .select("id, name, slug")
    .order("name");
  if (error) return jsonError(error.message, 500);
  return jsonOk({ items: data ?? [] });
}

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Body tidak valid.", 400);
  }

  const parsed = CategorySchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message || "Kategori tidak valid.", 400);
  }

  const db = createAdminClient();
  const { data, error } = await db
    .from("categories")
    .insert(parsed.data)
    .select("*")
    .single();
  if (error) return jsonError(error.message, 400);
  return jsonOk({ item: data }, 201);
}

export async function DELETE(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const { searchParams } = new URL(request.url);
  const id = Number(searchParams.get("id"));
  if (!Number.isFinite(id)) return jsonError("ID kategori tidak valid.", 400);

  const db = createAdminClient();
  const { error } = await db.from("categories").delete().eq("id", id);
  if (error) return jsonError(error.message, 400);
  return jsonOk({ deleted: true });
}
