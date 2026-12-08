import { createAdminClient } from "@/lib/supabase/client";
import { jsonError, jsonOk } from "@/lib/security/http";

export async function GET() {
  try {
    const db = createAdminClient();
    const [{ data: categories }, { data: settingsRows }] = await Promise.all([
      db.from("categories").select("id, name, slug").order("name"),
      db.from("site_settings").select("key, value"),
    ]);

    const settings: Record<string, string> = {};
    for (const row of settingsRows ?? []) {
      if (row.key) settings[row.key] = row.value ?? "";
    }

    return jsonOk({
      categories: categories ?? [],
      settings,
    });
  } catch (err) {
    console.error("GET /api/settings error:", err);
    return jsonError("Gagal memuat pengaturan publik.", 500);
  }
}
