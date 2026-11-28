import { getAdminSession } from "@/lib/auth/admin";
import { redirect } from "next/navigation";
import AdminSidebar from "@/components/admin/AdminSidebar";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin Dashboard – Smart Router Finder",
  robots: "noindex, nofollow",
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getAdminSession();
  if (!user) redirect("/admin/login");

  return (
    <div className="min-h-screen bg-slate-950 text-white flex">
      <AdminSidebar userEmail={user.email ?? ""} />
      <main className="flex-1 min-w-0 overflow-auto">
        <div className="p-6 lg:p-8">{children}</div>
      </main>
    </div>
  );
}
