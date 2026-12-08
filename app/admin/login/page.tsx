"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { loginAdminAction } from "@/lib/auth/actions";
import {
  Compass,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  ArrowLeft,
} from "lucide-react";

export default function AdminLoginPage() {
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  function handleSubmit(formData: FormData) {
    setError("");
    startTransition(async () => {
      const result = await loginAdminAction(formData);
      if (result?.error) {
        setError(result.error);
      }
    });
  }

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none">
        <div className="orb-primary absolute right-0 top-0 h-[480px] w-[480px]" />
        <div className="orb-accent absolute left-0 bottom-0 h-[380px] w-[380px]" />
        <div className="absolute inset-0 grid-bg opacity-25" />
      </div>

      <div className="relative w-full max-w-md space-y-4">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft size={14} />
          Kembali ke Beranda
        </Link>

        <div className="glass-panel rounded-3xl p-8 shadow-2xl">
          <div className="text-center mb-7">
            <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-500 text-white shadow-xl shadow-blue-500/30 mb-4">
              <Compass size={26} />
            </div>
            <h1 className="text-2xl font-bold text-white">Login Admin</h1>
            <p className="mt-1 text-xs text-slate-400">
              Smart Router Wisata Banten · Supabase Auth
            </p>
          </div>

          <div className="mb-6 flex items-center gap-2 rounded-xl border border-blue-500/25 bg-blue-500/10 px-4 py-3 text-xs text-blue-300">
            <ShieldCheck size={15} className="shrink-0" />
            <span>Autentikasi langsung menggunakan akun Supabase Auth</span>
          </div>

          <form action={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Email Admin
              </label>
              <div className="relative">
                <Mail
                  size={15}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
                />
                <input
                  name="email"
                  type="email"
                  required
                  placeholder="admin@contoh.com"
                  autoComplete="email"
                  className="w-full rounded-xl border border-white/10 bg-slate-900 pl-10 pr-4 py-3 text-sm text-white placeholder-slate-500 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Password
              </label>
              <div className="relative">
                <Lock
                  size={15}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
                />
                <input
                  name="password"
                  type={showPass ? "text" : "password"}
                  required
                  placeholder="••••••••"
                  autoComplete="current-password"
                  className="w-full rounded-xl border border-white/10 bg-slate-900 pl-10 pr-11 py-3 text-sm text-white placeholder-slate-500 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                  aria-label="Toggle Password"
                >
                  {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="rounded-xl border border-red-500/25 bg-red-500/10 px-4 py-3 text-xs text-red-300">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={isPending}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-4 py-3.5 text-sm font-semibold text-white btn-3d disabled:opacity-60"
            >
              {isPending ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Memverifikasi…
                </>
              ) : (
                <>
                  <Lock size={16} />
                  Masuk ke Dashboard
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
