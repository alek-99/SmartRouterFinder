"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import Image from "next/image";
import { loginAdminAction } from "@/lib/auth/actions";
import {
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
  ArrowLeft,
  Loader2,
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
    <main className="login-page min-vh-100 d-flex align-items-center justify-content-center py-5 px-3">
      <div className="login-card card border-0 shadow-sm w-100">
        <div className="card-body p-4 p-md-5">

          {/* Logo */}
          <div className="text-center mb-4">
            <Link href="/" className="d-inline-block mb-4">
              <Image
                src="/logo.png"
                alt="Bantengo Logo"
                width={160}
                height={65}
                priority
                className="login-logo"
              />
            </Link>

            <h1 className="login-title fw-bold mb-2">
              Selamat Datang
            </h1>

            <p className="text-secondary small mb-0">
              Masuk ke dashboard administrator
            </p>
          </div>

          {/* Security Info */}
          {/* <div className="login-info d-flex align-items-center gap-3 p-3 rounded-3 mb-4">
            <div className="login-info-icon">
              <ShieldCheck size={20} />
            </div>
            <div>
              <div className="fw-semibold small">
                Akses Administrator
              </div>
              <div className="text-secondary" style={{ fontSize: "11px" }}>
                Login aman menggunakan Supabase Auth
              </div>
            </div>
          </div> */}

          {/* Form */}
          <form action={handleSubmit}>

            <div className="mb-3">
              <label className="form-label fw-semibold small">
                Email Admin
              </label>

              <div className="login-input-group input-group">
                <span className="input-group-text">
                  <Mail size={17} />
                </span>

                <input
                  type="email"
                  name="email"
                  required
                  autoComplete="email"
                  placeholder="admin@contoh.com"
                  className="form-control"
                />
              </div>
            </div>

            <div className="mb-4">
              <label className="form-label fw-semibold small">
                Password
              </label>

              <div className="login-input-group input-group">
                <span className="input-group-text">
                  <Lock size={17} />
                </span>

                <input
                  type={showPass ? "text" : "password"}
                  name="password"
                  required
                  autoComplete="current-password"
                  placeholder="Masukkan password"
                  className="form-control"
                />

                <button
                  type="button"
                  className="input-group-text login-password-toggle"
                  onClick={() => setShowPass((v) => !v)}
                  aria-label="Toggle Password"
                >
                  {showPass ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="alert alert-danger small py-3 mb-3" role="alert">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={isPending}
              className="btn login-submit w-100 py-3 fw-semibold d-flex align-items-center justify-content-center gap-2"
            >
              {isPending ? (
                <>
                  <Loader2 size={17} className="login-spinner" />
                  Memverifikasi...
                </>
              ) : (
                <>
                  <Lock size={16} />
                  Masuk ke Dashboard
                </>
              )}
            </button>
          </form>

          {/* Footer */}
          <div className="text-center mt-4">
            <Link
              href="/"
              className="login-back d-inline-flex align-items-center gap-2 text-decoration-none small"
            >
              <ArrowLeft size={15} />
              Kembali ke Beranda
            </Link>
          </div>

        </div>
      </div>
      <style jsx global>{`

/* =========================================
   ADMIN LOGIN - LIGHT THEME
========================================= */

.login-page {
  background: #f7f8f6;
  font-family: inherit;
  padding: 24px;
}

.login-card {
  max-width: 440px;
  border-radius: 20px;
  background: #ffffff;
  border: 1px solid #edf0eb !important;
}

.login-logo {
  width: 150px;
  height: 65px;
  object-fit: contain;
}

.login-title {
  color: #19372d;
  font-size: 26px;
  letter-spacing: -0.7px;
}

.login-info {
  background: #f5f8f5;
  border: 1px solid #e8eee8;
}

.login-info-icon {
  width: 40px;
  height: 40px;
  flex-shrink: 0;
  border-radius: 12px;
  background: #e5eee8;
  color: #19372d;
  display: flex;
  align-items: center;
  justify-content: center;
}

.login-input-group .input-group-text,
.login-input-group .form-control {
  background: #fff;
  border-color: #e5e9e4;
  color: #26332d;
  padding: 12px 13px;
  font-size: 14px;
  box-shadow: none;
}

.login-input-group .input-group-text {
  color: #849087;
}

.login-input-group .form-control:focus {
  border-color: #19372d;
  box-shadow: 0 0 0 3px rgba(25, 55, 45, 0.08);
  z-index: 3;
}

.login-input-group .form-control::placeholder {
  color: #adb5ae;
}

.login-password-toggle {
  cursor: pointer;
}

.login-password-toggle:hover {
  color: #19372d;
  background: #f8faf8;
}

.login-submit {
  background: #19372d;
  color: #fff;
  border: none;
  border-radius: 10px;
  font-size: 14px;
  transition: all 0.2s ease;
}

.login-submit:hover {
  background: #254b3d;
  color: #fff;
  transform: translateY(-1px);
}

.login-submit:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.login-back {
  color: #77827b;
  transition: color 0.2s ease;
}

.login-back:hover {
  color: #19372d;
}

.login-spinner {
  animation: login-spin 1s linear infinite;
}

@keyframes login-spin {
  to {
    transform: rotate(360deg);
  }
}

@media (max-width: 576px) {
  .login-card {
    border-radius: 16px;
  }

  .login-title {
    font-size: 23px;
  }
}
`}</style>
    </main>
  );
}