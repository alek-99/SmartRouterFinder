
import { Suspense } from "react";
import { connection } from "next/server";
import type { Metadata } from "next";
import { requireAdminUser } from "@/lib/auth/admin";
import AdminSidebar from "@/components/admin/AdminSidebar";

export const metadata: Metadata = {
  title: "Admin Dashboard",
  robots: "noindex, nofollow",
};

async function AuthenticatedAdminShell({
  children,
}: {
  children: React.ReactNode;
}) {
  await connection();
  const user = await requireAdminUser();

  return (
    <div className="min-h-screen bg-white flex flex-col lg:flex-row">
      <AdminSidebar userEmail={user.email ?? "Admin"} />

      <main className="flex-1 min-w-0 overflow-x-hidden bg-[#f8f7fc]">
        <div className="p-5 lg:p-8 max-w-[1600px] mx-auto w-full">
          {children}
        </div>
      </main>
    </div>
  );
}

export default function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-white flex items-center justify-center text-sm">
          Memuat Admin Dashboard…
        </div>
      }
    >
      <AuthenticatedAdminShell>
        {children}
      </AuthenticatedAdminShell>
    </Suspense>
  );
}
