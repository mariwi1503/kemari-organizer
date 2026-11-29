"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  RotateCcw,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import {
  loadDatabase,
  resetDatabaseToSeed,
  setAdminSession,
  setClientSession,
} from "@/lib/store";
import { verifyPin } from "@/lib/crypto";

export function LoginView() {
  const router = useRouter();
  const [portalMode, setPortalMode] = useState<"client" | "admin">("client");

  // Client login state
  const [invoiceNumber, setInvoiceNumber] = useState("");
  const [pin, setPin] = useState("");
  const [showPin, setShowPin] = useState(false);

  // Admin login state
  const [adminEmail, setAdminEmail] = useState("");
  const [adminPass, setAdminPass] = useState("");
  const [showAdminPass, setShowAdminPass] = useState(false);

  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);

  const handleClientLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setInfo("");
    setLoading(true);

    try {
      const db = loadDatabase();
      const targetInvoice = invoiceNumber.trim().toUpperCase();
      const project = db.projects.find(
        (p) => p.invoiceNumber.toUpperCase() === targetInvoice
      );

      if (!project) {
        setError(
          "Nomor Invoice tidak ditemukan. Pastikan format sesuai (contoh: INV-WO-2026-0108)."
        );
        setLoading(false);
        return;
      }

      if (!/^\d{6}$/.test(pin.trim())) {
        setError("PIN akses harus berupa 6 digit angka.");
        setLoading(false);
        return;
      }

      const valid = await verifyPin(pin.trim(), project.pinHash);
      if (!valid) {
        setError(
          "PIN akses tidak sesuai. Hubungi Admin Kemari jika Anda memerlukan Reset PIN."
        );
        setLoading(false);
        return;
      }

      setClientSession(project);
      router.push("/dashboard");
    } catch {
      setError("Terjadi kendala saat memverifikasi kredensial.");
      setLoading(false);
    }
  };

  const handleAdminLogin = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setInfo("");

    const email = adminEmail.trim().toLowerCase();
    const pass = adminPass.trim();

    if (email === "admin@kemariwedding.id" && pass === "KEMARI2026") {
      setAdminSession("Amanda Salsabila", "admin@kemariwedding.id");
      router.push("/admin");
      return;
    }

    setError("Email atau kata sandi Admin/Planner tidak valid.");
  };

  const handleResetDemo = () => {
    resetDatabaseToSeed();
    setInfo("Data demo berhasil dikembalikan ke kondisi awal.");
    setError("");
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
        {/* Login Card */}
        <div className="rounded-3xl border border-border-warm bg-white p-6 shadow-sm sm:p-10 lg:col-span-7">
          <div className="flex gap-2 rounded-full border border-border-warm bg-ivory p-1" role="tablist" aria-label="Pilih jenis portal login">
            <button
              type="button"
              role="tab"
              aria-selected={portalMode === "client"}
              onClick={() => {
                setPortalMode("client");
                setError("");
              }}
              className={`flex-1 min-h-10 rounded-full px-4 text-xs font-semibold uppercase tracking-wider transition ${
                portalMode === "client"
                  ? "bg-gold-dark text-white shadow-xs"
                  : "text-espresso-soft hover:text-espresso"
              }`}
            >
              Portal Klien (Pengantin)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={portalMode === "admin"}
              onClick={() => {
                setPortalMode("admin");
                setError("");
              }}
              className={`flex-1 min-h-10 rounded-full px-4 text-xs font-semibold uppercase tracking-wider transition ${
                portalMode === "admin"
                  ? "bg-gold-dark text-white shadow-xs"
                  : "text-espresso-soft hover:text-espresso"
              }`}
            >
              Admin &amp; Planner
            </button>
          </div>

          {error && (
            <div
              role="alert"
              className="mt-5 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-900"
            >
              {error}
            </div>
          )}

          {info && (
            <div
              role="status"
              className="mt-5 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm text-emerald-900"
            >
              {info}
            </div>
          )}

          {portalMode === "client" ? (
            <form onSubmit={handleClientLogin} className="mt-7 space-y-5">
              <div>
                <h1 className="font-serif text-3xl font-semibold text-espresso">
                  Masuk ke Dashboard Klien
                </h1>
                <p className="mt-1.5 text-sm text-espresso-soft">
                  Gunakan <strong>Nomor Invoice</strong> dan{" "}
                  <strong>PIN 6 digit</strong> yang dikirimkan Admin Kemari
                  setelah booking Anda dikonfirmasi.
                </p>
              </div>

              <div>
                <label
                  htmlFor="invoice-number"
                  className="block text-sm font-medium text-espresso"
                >
                  Nomor Invoice <span aria-hidden="true">*</span>
                </label>
                <input
                  id="invoice-number"
                  name="invoiceNumber"
                  type="text"
                  required
                  autoComplete="username"
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  value={invoiceNumber}
                  onChange={(e) => setInvoiceNumber(e.target.value)}
                  placeholder="INV-WO-2026-0108"
                  className="mt-1.5 min-h-12 w-full rounded-xl border border-border-warm bg-ivory px-4 font-mono text-base uppercase text-espresso"
                />
              </div>

              <div>
                <label
                  htmlFor="client-pin"
                  className="block text-sm font-medium text-espresso"
                >
                  PIN Akses (6 Digit) <span aria-hidden="true">*</span>
                </label>
                <div className="relative mt-1.5">
                  <input
                    id="client-pin"
                    name="pin"
                    type={showPin ? "text" : "password"}
                    inputMode="numeric"
                    pattern="\d{6}"
                    maxLength={6}
                    required
                    autoComplete="current-password"
                    value={pin}
                    onChange={(e) =>
                      setPin(e.target.value.replace(/\D/g, "").slice(0, 6))
                    }
                    aria-describedby="pin-help"
                    placeholder="••••••"
                    className="min-h-12 w-full rounded-xl border border-border-warm bg-ivory pl-4 pr-12 font-mono text-base tracking-[0.25em] text-espresso"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPin((s) => !s)}
                    aria-pressed={showPin}
                    aria-label={showPin ? "Sembunyikan PIN" : "Tampilkan PIN"}
                    className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted hover:text-espresso"
                  >
                    {showPin ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
                <p id="pin-help" className="mt-1 text-xs text-muted">
                  Masukkan 6 digit angka. Tidak ada pendaftaran akun mandiri.
                </p>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-gold-dark px-6 text-sm font-semibold uppercase tracking-wider text-white transition hover:bg-gold-deep disabled:opacity-60"
              >
                <KeyRound className="h-4 w-4" aria-hidden="true" />
                <span>{loading ? "Memverifikasi..." : "Masuk Dashboard Klien"}</span>
              </button>
            </form>
          ) : (
            <form onSubmit={handleAdminLogin} className="mt-7 space-y-5">
              <div>
                <h1 className="font-serif text-3xl font-semibold text-espresso">
                  Portal Admin &amp; Wedding Planner
                </h1>
                <p className="mt-1.5 text-sm text-espresso-soft">
                  Kelola pengajuan booking, konfirmasi invoice &amp; PIN klien,
                  rundown acara, keuangan, vendor, dan CMS website.
                </p>
              </div>

              <div>
                <label
                  htmlFor="admin-email"
                  className="block text-sm font-medium text-espresso"
                >
                  Email Tim Kemari <span aria-hidden="true">*</span>
                </label>
                <input
                  id="admin-email"
                  name="email"
                  type="email"
                  required
                  autoComplete="username"
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  placeholder="admin@kemariwedding.id"
                  className="mt-1.5 min-h-12 w-full rounded-xl border border-border-warm bg-ivory px-4 text-base text-espresso"
                />
              </div>

              <div>
                <label
                  htmlFor="admin-password"
                  className="block text-sm font-medium text-espresso"
                >
                  Kata Sandi <span aria-hidden="true">*</span>
                </label>
                <div className="relative mt-1.5">
                  <input
                    id="admin-password"
                    name="password"
                    type={showAdminPass ? "text" : "password"}
                    required
                    autoComplete="current-password"
                    value={adminPass}
                    onChange={(e) => setAdminPass(e.target.value)}
                    className="min-h-12 w-full rounded-xl border border-border-warm bg-ivory pl-4 pr-12 text-base text-espresso"
                  />
                  <button
                    type="button"
                    onClick={() => setShowAdminPass((s) => !s)}
                    aria-pressed={showAdminPass}
                    aria-label={
                      showAdminPass ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"
                    }
                    className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted hover:text-espresso"
                  >
                    {showAdminPass ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-gold-dark px-6 text-sm font-semibold uppercase tracking-wider text-white transition hover:bg-gold-deep"
              >
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                <span>Masuk Panel Admin</span>
              </button>
            </form>
          )}
        </div>

        {/* Right Demo Credentials Helper */}
        <aside className="space-y-5 lg:col-span-5">
          <div className="rounded-3xl border border-gold/40 bg-champagne/55 p-6 space-y-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-gold-dark">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>Akses Demo Cepat (LocalStorage)</span>
            </div>
            <p className="text-xs leading-relaxed text-espresso-soft">
              Seluruh data disimpan di peramban menggunakan{" "}
              <code className="rounded bg-white px-1.5 py-0.5 font-mono text-[11px]">
                localStorage
              </code>
              . Gunakan akun demo berikut untuk langsung menguji Dashboard Klien
              maupun Admin:
            </p>

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => {
                  setPortalMode("client");
                  setInvoiceNumber("INV-WO-2026-0108");
                  setPin("482910");
                  setError("");
                }}
                className="w-full rounded-2xl border border-border-warm bg-white p-3.5 text-left transition hover:border-gold"
              >
                <p className="text-xs font-semibold text-gold-dark">
                  Isi Klien 1: Raka &amp; Anindita (Hotel Majapahit)
                </p>
                <p className="mt-0.5 font-mono text-xs text-espresso">
                  Invoice: INV-WO-2026-0108 • PIN: 482910
                </p>
              </button>

              <button
                type="button"
                onClick={() => {
                  setPortalMode("client");
                  setInvoiceNumber("INV-WO-2026-0112");
                  setPin("739204");
                  setError("");
                }}
                className="w-full rounded-2xl border border-border-warm bg-white p-3.5 text-left transition hover:border-gold"
              >
                <p className="text-xs font-semibold text-gold-dark">
                  Isi Klien 2: Daniel &amp; Vanessa (The Westin)
                </p>
                <p className="mt-0.5 font-mono text-xs text-espresso">
                  Invoice: INV-WO-2026-0112 • PIN: 739204
                </p>
              </button>

              <button
                type="button"
                onClick={() => {
                  setPortalMode("admin");
                  setAdminEmail("admin@kemariwedding.id");
                  setAdminPass("KEMARI2026");
                  setError("");
                }}
                className="w-full rounded-2xl border border-border-warm bg-white p-3.5 text-left transition hover:border-gold"
              >
                <p className="text-xs font-semibold text-espresso flex items-center gap-1.5">
                  <Lock className="h-3.5 w-3.5 text-gold-dark" aria-hidden="true" />
                  Isi Akun Admin &amp; Planner
                </p>
                <p className="mt-0.5 font-mono text-xs text-espresso-soft">
                  admin@kemariwedding.id • Sandi: KEMARI2026
                </p>
              </button>
            </div>

            <div className="flex items-center justify-between border-t border-border-warm pt-4">
              <Link
                href="/konsultasi"
                className="text-xs font-semibold text-gold-dark hover:underline"
              >
                Belum punya Invoice? Ajukan Booking
              </Link>
              <button
                type="button"
                onClick={handleResetDemo}
                className="inline-flex items-center gap-1.5 rounded-full border border-border-warm bg-white px-3 py-1.5 text-[11px] font-medium text-espresso-soft hover:border-gold"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                Reset Demo
              </button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
