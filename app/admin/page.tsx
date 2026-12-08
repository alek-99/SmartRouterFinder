import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getAdminUser } from "@/lib/auth/admin";

async function AdminEntryCheck(): Promise<React.ReactNode> {
  await connection();
  const user = await getAdminUser();
  if (user) {
    redirect("/admin/dashboard");
  }
  redirect("/admin/login");
  return null;
}

export default function AdminIndexPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-400 text-sm">
          Memeriksa sesi admin…
        </div>
      }
    >
      <AdminEntryCheck />
    </Suspense>
  );
}
