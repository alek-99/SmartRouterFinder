import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/client";
import { serverEnv } from "@/lib/env";
import { getClientIp, jsonError, jsonOk } from "@/lib/security/http";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { verifyTurnstileToken } from "@/lib/security/turnstile";

const RatingSchema = z.object({
  destination_id: z.string().uuid("ID destinasi tidak valid."),
  visitor_name: z
    .string()
    .trim()
    .min(2, "Nama minimal 2 karakter.")
    .max(60, "Nama maksimal 60 karakter."),
  stars: z.number().int().min(1).max(5),
  review: z
    .string()
    .trim()
    .max(500, "Ulasan maksimal 500 karakter.")
    .optional()
    .default(""),
  turnstileToken: z.string().optional(),
});

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = checkRateLimit("form", ip, serverEnv.rateLimitFormPerMin);
  if (!limit.allowed) {
    return jsonError(
      `Terlalu banyak pengiriman ulasan. Coba lagi dalam ${limit.resetInSeconds} detik.`,
      429
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Request body tidak valid.", 400);
  }

  const parsed = RatingSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(
      parsed.error.issues[0]?.message || "Data rating tidak valid.",
      400
    );
  }

  const turnstile = await verifyTurnstileToken(parsed.data.turnstileToken, ip);
  if (!turnstile.success) {
    return jsonError(turnstile.error || "Verifikasi anti-bot gagal.", 403);
  }

  try {
    const db = createAdminClient();
    const { data: dest } = await db
      .from("destinations")
      .select("id")
      .eq("id", parsed.data.destination_id)
      .eq("is_published", true)
      .maybeSingle();

    if (!dest) {
      return jsonError("Destinasi tidak ditemukan.", 404);
    }

    const { data, error } = await db
      .from("ratings")
      .insert({
        destination_id: parsed.data.destination_id,
        visitor_name: parsed.data.visitor_name,
        stars: parsed.data.stars,
        review: parsed.data.review || null,
        is_visible: true,
      })
      .select("id, destination_id, visitor_name, stars, review, created_at")
      .single();

    if (error) {
      return jsonError(`Gagal menyimpan rating: ${error.message}`, 500);
    }

    return jsonOk({ message: "Terima kasih atas ulasan Anda!", rating: data }, 201);
  } catch (err) {
    console.error("POST /api/ratings error:", err);
    return jsonError("Gagal mengirim rating.", 500);
  }
}
