import { createAdminClient } from "@/lib/supabase/client";
import { jsonError, jsonOk } from "@/lib/security/http";

export async function GET() {
  try {
    const db = createAdminClient();
    const { data, error } = await db
      .from("messages")
      .select("id, name, message, created_at")
      .eq("show_as_testimonial", true)
      .order("created_at", { ascending: false })
      .limit(12);

    if (error) {
      return jsonError(`Gagal memuat testimoni: ${error.message}`, 500);
    }

    return jsonOk({ items: data ?? [] });
  } catch (err) {
    console.error("GET /api/testimonials error:", err);
    return jsonError("Gagal memuat testimoni.", 500);
  }
}
