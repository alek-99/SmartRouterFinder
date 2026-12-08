import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/client";
import { requireAdminApi } from "@/lib/auth/api-guard";
import { jsonError, jsonOk } from "@/lib/security/http";

const SettingsSchema = z.record(z.string(), z.string().max(1000));

export async function GET() {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const db = createAdminClient();
  const { data, error } = await db.from("site_settings").select("key, value");
  if (error) return jsonError(error.message, 500);

  const settings: Record<string, string> = {};
  for (const row of data ?? []) {
    settings[row.key] = row.value ?? "";
  }
  return jsonOk({ settings });
}

export async function PUT(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Body tidak valid.", 400);
  }

  const parsed = SettingsSchema.safeParse(body);
  if (!parsed.success) return jsonError("Format pengaturan tidak valid.", 400);

  const rows = Object.entries(parsed.data).map(([key, value]) => ({
    key,
    value,
  }));

  const db = createAdminClient();
  const { error } = await db
    .from("site_settings")
    .upsert(rows, { onConflict: "key" });

  if (error) return jsonError(error.message, 500);
  return jsonOk({ saved: true });
}
