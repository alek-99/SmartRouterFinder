import { NextResponse } from "next/server";
import { getAdminUser } from "./admin";
import { jsonError } from "@/lib/security/http";

export async function requireAdminApi(): Promise<
  | { ok: true; userId: string; email: string }
  | { ok: false; response: NextResponse }
> {
  const user = await getAdminUser();
  if (!user) {
    return {
      ok: false,
      response: jsonError("Sesi admin tidak valid atau sudah berakhir.", 401),
    };
  }
  return {
    ok: true,
    userId: user.id,
    email: user.email ?? "",
  };
}
