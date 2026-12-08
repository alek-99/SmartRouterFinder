"use server";

import { redirect } from "next/navigation";
import { clearAdminSession, signInAdminWithPassword } from "./admin";

export async function loginAdminAction(formData: FormData) {
  const email = formData.get("email");
  const password = formData.get("password");

  if (typeof email !== "string" || typeof password !== "string") {
    return { error: "Email dan password wajib diisi." };
  }

  const res = await signInAdminWithPassword(email, password);
  if (res.error) {
    return { error: res.error };
  }

  redirect("/admin/dashboard");
}

export async function logoutAdminAction() {
  await clearAdminSession();
  redirect("/admin/login");
}
