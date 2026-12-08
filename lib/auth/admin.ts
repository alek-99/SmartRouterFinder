import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { publicEnv, serverEnv } from "@/lib/env";

export const SESSION_COOKIE = "admin_session";
export const REFRESH_COOKIE = "admin_refresh";
const SESSION_MAX_AGE = 60 * 60 * 8; // 8 hours

function createAuthClient() {
  return createClient(publicEnv.supabaseUrl, publicEnv.supabaseAnonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

export async function signInAdminWithPassword(
  email: string,
  password: string
): Promise<{ error?: string }> {
  const cleanEmail = email.trim().toLowerCase();
  if (!cleanEmail || !password) {
    return { error: "Email dan password wajib diisi." };
  }

  try {
    // Authenticate directly against Supabase Auth without querying profiles table
    const client = createAuthClient();
    const { data, error } = await client.auth.signInWithPassword({
      email: cleanEmail,
      password,
    });

    if (error || !data.session || !data.user) {
      return { error: "Email atau password salah." };
    }

    const cookieStore = await cookies();
    cookieStore.set(SESSION_COOKIE, data.session.access_token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: SESSION_MAX_AGE,
      path: "/",
    });

    if (data.session.refresh_token) {
      cookieStore.set(REFRESH_COOKIE, data.session.refresh_token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: SESSION_MAX_AGE,
        path: "/",
      });
    }

    return {};
  } catch {
    return { error: "Gagal terhubung ke layanan autentikasi." };
  }
}

export async function clearAdminSession() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
  cookieStore.delete(REFRESH_COOKIE);
}

export async function getAdminUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  try {
    // Direct verification via Supabase Auth (no profiles table required)
    const verifier = serverEnv.serviceRoleKey
      ? createClient(publicEnv.supabaseUrl, serverEnv.serviceRoleKey, {
          auth: { persistSession: false, autoRefreshToken: false },
        })
      : createAuthClient();

    const { data, error } = await verifier.auth.getUser(token);
    if (!error && data.user) {
      return data.user;
    }

    // Try refresh token if access token expired
    const refreshToken = cookieStore.get(REFRESH_COOKIE)?.value;
    if (refreshToken) {
      const authClient = createAuthClient();
      const { data: refreshed, error: refreshErr } =
        await authClient.auth.refreshSession({ refresh_token: refreshToken });
      if (!refreshErr && refreshed.session && refreshed.user) {
        try {
          cookieStore.set(SESSION_COOKIE, refreshed.session.access_token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: SESSION_MAX_AGE,
            path: "/",
          });
        } catch {
          // Ignore cookie mutation in read-only Server Component render
        }
        return refreshed.user;
      }
    }

    return null;
  } catch {
    return null;
  }
}

export async function requireAdminUser() {
  const user = await getAdminUser();
  if (!user) {
    redirect("/admin/login");
  }
  return user;
}
