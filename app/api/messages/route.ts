import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/client";
import { serverEnv } from "@/lib/env";
import { getClientIp, jsonError, jsonOk } from "@/lib/security/http";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { verifyTurnstileToken } from "@/lib/security/turnstile";

const MessageSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Nama minimal 2 karakter.")
    .max(80, "Nama maksimal 80 karakter."),
  email: z
    .string()
    .trim()
    .email("Format email tidak valid.")
    .max(120)
    .optional()
    .or(z.literal("")),
  message: z
    .string()
    .trim()
    .min(10, "Pesan minimal 10 karakter.")
    .max(1000, "Pesan maksimal 1000 karakter."),
  turnstileToken: z.string().optional(),
});

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = checkRateLimit("form", ip, serverEnv.rateLimitFormPerMin);
  if (!limit.allowed) {
    return jsonError(
      `Terlalu banyak pengiriman pesan. Coba lagi dalam ${limit.resetInSeconds} detik.`,
      429
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Request body tidak valid.", 400);
  }

  const parsed = MessageSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(
      parsed.error.issues[0]?.message || "Data pesan tidak valid.",
      400
    );
  }

  const turnstile = await verifyTurnstileToken(parsed.data.turnstileToken, ip);
  if (!turnstile.success) {
    return jsonError(turnstile.error || "Verifikasi anti-bot gagal.", 403);
  }

  try {
    const db = createAdminClient();
    const { data, error } = await db
      .from("messages")
      .insert({
        name: parsed.data.name,
        email: parsed.data.email || null,
        message: parsed.data.message,
        is_read: false,
        show_as_testimonial: false,
      })
      .select("id, name, message, created_at")
      .single();

    if (error) {
      return jsonError(`Gagal mengirim pesan: ${error.message}`, 500);
    }

    return jsonOk(
      {
        message: "Pesan Anda berhasil dikirim. Terima kasih!",
        data,
      },
      201
    );
  } catch (err) {
    console.error("POST /api/messages error:", err);
    return jsonError("Gagal mengirim pesan.", 500);
  }
}
