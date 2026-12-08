import { NextResponse } from "next/server";

export function applySecurityHeaders(response: NextResponse): NextResponse {
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("Cache-Control", "no-store");
  return response;
}

export function jsonOk<T>(data: T, status = 200) {
  return applySecurityHeaders(NextResponse.json(data, { status }));
}

export function jsonError(message: string, status = 400, extra?: Record<string, unknown>) {
  return applySecurityHeaders(
    NextResponse.json({ message, error: message, ...extra }, { status })
  );
}

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  return request.headers.get("x-real-ip") || "127.0.0.1";
}

// Client-safe JSON parser that never throws "Unexpected end of JSON input"
export async function parseJsonSafe<T = unknown>(
  response: Response
): Promise<{ data: T | null; rawText: string }> {
  const rawText = await response.text();
  if (!rawText || !rawText.trim()) {
    return { data: null, rawText: "" };
  }
  try {
    return { data: JSON.parse(rawText) as T, rawText };
  } catch {
    return { data: null, rawText };
  }
}
