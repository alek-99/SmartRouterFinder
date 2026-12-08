import { serverEnv } from "@/lib/env";

export async function verifyTurnstileToken(
  token: string | null | undefined,
  remoteIp?: string
): Promise<{ success: boolean; error?: string }> {
  // If Turnstile secret key is not configured in .env.local, allow request cleanly
  if (!serverEnv.turnstileSecretKey) {
    return { success: true };
  }

  if (!token || typeof token !== "string" || token.trim().length === 0) {
    return {
      success: false,
      error: "Verifikasi anti-bot (Turnstile) wajib diselesaikan.",
    };
  }

  try {
    const formData = new URLSearchParams({
      secret: serverEnv.turnstileSecretKey,
      response: token,
    });
    if (remoteIp && remoteIp !== "unknown") {
      formData.append("remoteip", remoteIp);
    }

    const res = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        body: formData,
        cache: "no-store",
      }
    );

    if (!res.ok) {
      return { success: false, error: "Gagal memverifikasi token anti-bot." };
    }

    const result = (await res.json()) as { success?: boolean };
    if (!result.success) {
      return {
        success: false,
        error: "Verifikasi anti-bot tidak valid atau kedaluwarsa.",
      };
    }

    return { success: true };
  } catch {
    return { success: false, error: "Kesalahan saat verifikasi anti-bot." };
  }
}
