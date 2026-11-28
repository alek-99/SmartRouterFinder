import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth/admin";

export default async function AdminLoginRedirect() {
  const user = await getAdminSession();
  if (user) redirect("/admin/dashboard");
  redirect("/admin/login");
}
