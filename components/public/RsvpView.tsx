"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Calendar, CheckCircle2, MapPin, Send } from "lucide-react";
import { submitGuestRsvpByInvoice, useKemariDatabase } from "@/lib/store";
import { formatDateID } from "@/lib/format";
import type { GuestCategory } from "@/lib/types";

export function RsvpView() {
  const { db } = useKemariDatabase();
  const searchParams = useSearchParams();
  const invParam = searchParams.get("inv") || "INV-WO-2026-0108";

  const project = db.projects.find(
    (p) => p.invoiceNumber.toUpperCase() === invParam.toUpperCase()
  );

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [category, setCategory] = useState<GuestCategory>("Teman");
  const [rsvpStatus, setRsvpStatus] = useState<"Hadir" | "Tidak Hadir">("Hadir");
  const [pax, setPax] = useState(2);
  const [notes, setNotes] = useState("");
  const [done, setDone] = useState<{ coupleDisplay: string } | null>(null);
  const [error, setError] = useState("");

  if (!project) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="font-serif text-3xl font-semibold text-espresso">
          Undangan RSVP Tidak Ditemukan
        </h1>
        <p className="mt-2 text-sm text-espresso-soft">
          Tautan RSVP dengan nomor invoice <code className="font-mono">{invParam}</code>{" "}
          tidak valid atau belum dikonfirmasi.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex rounded-full bg-gold-dark px-6 py-3 text-xs font-semibold uppercase tracking-wider text-white"
        >
          Kembali ke Beranda
        </Link>
      </div>
    );
  }

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    if (!name.trim()) {
      setError("Mohon tuliskan nama lengkap Anda.");
      return;
    }

    try {
      const res = submitGuestRsvpByInvoice(project.invoiceNumber, {
        name,
        phone,
        category,
        rsvpStatus,
        pax: rsvpStatus === "Hadir" ? pax : 0,
        notes,
      });
      setDone({ coupleDisplay: res.coupleDisplay });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan RSVP.");
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-14 sm:px-6">
      <div className="overflow-hidden rounded-3xl border border-gold/40 bg-white shadow-lg">
        <div className="border-b border-border-warm bg-gradient-to-b from-champagne via-ivory to-white px-6 py-10 text-center text-espresso sm:px-10">
          <div className="mx-auto mb-4 relative h-16 w-16 overflow-hidden rounded-full border border-gold/60 bg-ivory shadow-sm">
            <Image
              src="/images/logo.png"
              alt="Logo Kemari Wedding Organizer"
              fill
              sizes="64px"
              className="object-cover"
            />
          </div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-gold-dark">
            Undangan Resmi &amp; RSVP Online
          </p>
          <h1 className="mt-2 font-serif text-4xl font-semibold text-espresso sm:text-5xl">
            {project.coupleDisplay}
          </h1>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-4 text-xs text-espresso-soft">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-gold-dark" aria-hidden="true" />
              {formatDateID(project.receptionDate)} • {project.receptionTime}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-gold-dark" aria-hidden="true" />
              {project.venueName}
            </span>
          </div>
        </div>

        <div className="p-6 sm:p-10">
          {done ? (
            <div role="status" className="text-center space-y-4 py-4">
              <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-800">
                <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
              </div>
              <h2 className="font-serif text-3xl font-semibold text-espresso">
                Terima Kasih atas Konfirmasi Anda
              </h2>
              <p className="text-sm text-espresso-soft">
                Status kehadiran Anda untuk pernikahan{" "}
                <strong>{done.coupleDisplay}</strong> telah langsung diperbarui di
                Daftar Tamu Dashboard Klien Kemari.
              </p>
              <button
                type="button"
                onClick={() => {
                  setDone(null);
                  setName("");
                  setPhone("");
                  setNotes("");
                }}
                className="rounded-full border border-border-warm px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-espresso hover:border-gold"
              >
                Konfirmasi Tamu Lainnya
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-900"
                >
                  {error}
                </div>
              )}

              <div>
                <label htmlFor="rsvp-name" className="block text-sm font-medium text-espresso">
                  Nama Lengkap Tamu <span aria-hidden="true">*</span>
                </label>
                <input
                  id="rsvp-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: dr. Clarissa Kusuma"
                  className="mt-1.5 min-h-12 w-full rounded-xl border border-border-warm bg-ivory px-4 text-base text-espresso"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="rsvp-phone" className="block text-sm font-medium text-espresso">
                    Nomor WhatsApp
                  </label>
                  <input
                    id="rsvp-phone"
                    type="tel"
                    inputMode="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="0812-xxxx-xxxx"
                    className="mt-1.5 min-h-12 w-full rounded-xl border border-border-warm bg-ivory px-4 text-base text-espresso"
                  />
                </div>
                <div>
                  <label htmlFor="rsvp-category" className="block text-sm font-medium text-espresso">
                    Hubungan / Kategori
                  </label>
                  <select
                    id="rsvp-category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value as GuestCategory)}
                    className="mt-1.5 min-h-12 w-full rounded-xl border border-border-warm bg-ivory px-4 text-base text-espresso"
                  >
                    <option value="Keluarga Inti">Keluarga Inti</option>
                    <option value="VIP">VIP</option>
                    <option value="Rekan Kerja">Rekan Kerja</option>
                    <option value="Teman">Teman</option>
                    <option value="Umum">Umum</option>
                  </select>
                </div>
              </div>

              <fieldset className="space-y-2">
                <legend className="text-sm font-medium text-espresso">
                  Konfirmasi Kehadiran
                </legend>
                <div className="grid grid-cols-2 gap-3">
                  {(["Hadir", "Tidak Hadir"] as const).map((opt) => (
                    <label
                      key={opt}
                      className={`flex cursor-pointer items-center justify-center gap-2 rounded-xl border p-3.5 text-sm font-medium ${
                        rsvpStatus === opt
                          ? "border-gold bg-champagne/60 text-espresso"
                          : "border-border-warm bg-ivory text-espresso-soft"
                      }`}
                    >
                      <input
                        type="radio"
                        name="rsvpStatus"
                        checked={rsvpStatus === opt}
                        onChange={() => setRsvpStatus(opt)}
                        className="accent-gold-dark"
                      />
                      <span>{opt}</span>
                    </label>
                  ))}
                </div>
              </fieldset>

              {rsvpStatus === "Hadir" && (
                <div>
                  <label htmlFor="rsvp-pax" className="block text-sm font-medium text-espresso">
                    Jumlah Tamu Hadir (Pax)
                  </label>
                  <select
                    id="rsvp-pax"
                    value={pax}
                    onChange={(e) => setPax(Number(e.target.value))}
                    className="mt-1.5 min-h-12 w-full rounded-xl border border-border-warm bg-ivory px-4 text-base text-espresso"
                  >
                    <option value={1}>1 Orang</option>
                    <option value={2}>2 Orang</option>
                    <option value={3}>3 Orang</option>
                    <option value={4}>4 Orang (Keluarga)</option>
                  </select>
                </div>
              )}

              <div>
                <label htmlFor="rsvp-notes" className="block text-sm font-medium text-espresso">
                  Ucapan Doa atau Catatan Diet / Alergi Makanan
                </label>
                <textarea
                  id="rsvp-notes"
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Tuliskan doa restu atau kebutuhan khusus (mis. vegetarian)"
                  className="mt-1.5 w-full rounded-xl border border-border-warm bg-ivory p-4 text-base text-espresso"
                />
              </div>

              <button
                type="submit"
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-gold-dark px-6 text-sm font-semibold uppercase tracking-wider text-white transition hover:bg-gold-deep"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                <span>Kirim Konfirmasi RSVP</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
