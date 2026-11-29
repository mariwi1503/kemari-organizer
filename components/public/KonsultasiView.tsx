"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useRef, useState } from "react";
import {
  CheckCircle2,
  ExternalLink,
  MapPin,
  Phone,
  Send,
  Sparkles,
} from "lucide-react";
import { submitPublicBooking, useKemariDatabase } from "@/lib/store";
import { ADMIN_WA_NUMBER, buildWhatsAppLink, formatIDR } from "@/lib/format";
import type { BookingInquiry } from "@/lib/types";

export function KonsultasiView() {
  const { db } = useKemariDatabase();
  const searchParams = useSearchParams();
  const statusRef = useRef<HTMLDivElement>(null);

  const preselectPkg = searchParams.get("paket") || "pkg-all-in";
  const preselectGuests = Number(searchParams.get("tamu")) || 400;
  const preselectVenue = searchParams.get("venue") || "";
  const preselectEstimate = Number(searchParams.get("estimasi")) || 0;

  const [groomName, setGroomName] = useState("");
  const [brideName, setBrideName] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [email, setEmail] = useState("");
  const [eventDate, setEventDate] = useState("2027-08-15");
  const [city, setCity] = useState("Surabaya");
  const [venuePreference, setVenuePreference] = useState(preselectVenue);
  const [estimatedGuests, setEstimatedGuests] = useState(preselectGuests);
  const [packageId, setPackageId] = useState(preselectPkg);
  const [notes, setNotes] = useState(
    preselectEstimate
      ? `Estimasi kalkulator awal: ${formatIDR(preselectEstimate)}. `
      : ""
  );
  const [submitted, setSubmitted] = useState<BookingInquiry | null>(null);
  const [errorMsg, setErrorMsg] = useState("");

  const selectedPkg =
    db.packages.find((p) => p.id === packageId) || db.packages[0];

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg("");

    if (!groomName.trim() || !brideName.trim() || !whatsapp.trim() || !eventDate) {
      setErrorMsg("Mohon lengkapi seluruh kolom wajib yang ditandai bintang (*).");
      return;
    }

    const created = submitPublicBooking({
      groomName: groomName.trim(),
      brideName: brideName.trim(),
      whatsapp: whatsapp.trim(),
      email: email.trim() || "klien@kemariwedding.id",
      eventDate,
      city: city.trim() || "Surabaya",
      venuePreference: venuePreference.trim() || "Rekomendasi Tim Kemari",
      estimatedGuests: Number(estimatedGuests) || 300,
      packageId: selectedPkg.id,
      packageName: selectedPkg.name,
      notes: notes.trim(),
    });

    setSubmitted(created);
    setTimeout(() => statusRef.current?.focus(), 50);
  };

  const quickWaMessage = [
    "Halo Admin Kemari Wedding Organizer Surabaya,",
    `Kami *${groomName || "Calon Pengantin"} & ${brideName || "Pasangan"}* ingin berkonsultasi untuk rencana pernikahan:`,
    `• Rencana Tanggal: ${eventDate}`,
    `• Kota / Venue: ${city}${venuePreference ? ` (${venuePreference})` : ""}`,
    `• Estimasi Tamu: ${estimatedGuests} pax`,
    `• Pilihan Paket: ${selectedPkg?.name}`,
    "",
    "Mohon info ketersediaan tanggal & jadwal temu di Atelier Surabaya.",
  ].join("\n");

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="grid gap-10 lg:grid-cols-12">
        {/* Left Info */}
        <div className="space-y-6 lg:col-span-5">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold-dark">
            Konsultasi &amp; Pengajuan Booking
          </p>
          <h1 className="font-serif text-4xl font-semibold text-espresso sm:text-5xl">
            Mulai Perjalanan Pernikahan Anda di Surabaya
          </h1>
          <p className="text-sm leading-relaxed text-espresso-soft sm:text-base">
            Isi formulir pengajuan di samping untuk pengecekan ketersediaan
            tanggal acara. Setelah kesepakatan awal (DP) bersama planner kami,
            Admin Kemari akan mengonfirmasi booking dan menerbitkan{" "}
            <strong className="font-semibold text-espresso">
              Nomor Invoice &amp; PIN 6 Digit
            </strong>{" "}
            untuk mengakses Dashboard Klien Anda.
          </p>

          <div className="rounded-2xl border border-border-warm bg-white p-6 space-y-4">
            <h2 className="font-serif text-xl font-semibold text-espresso">
              Kunjungi Studio Konsultasi Kami
            </h2>
            <p className="flex items-start gap-2.5 text-sm text-espresso-soft">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-dark" aria-hidden="true" />
              <span>
                Jl. Darmo Permai Selatan No. 48, Dukuhpakis, Surabaya 60226,
                Jawa Timur
              </span>
            </p>
            <p className="flex items-center gap-2.5 text-sm text-espresso-soft">
              <Phone className="h-4 w-4 shrink-0 text-gold-dark" aria-hidden="true" />
              <span>+62 812-3456-7890 (Selasa – Minggu, 10.00 – 19.00 WIB)</span>
            </p>
            <a
              href={buildWhatsAppLink(ADMIN_WA_NUMBER, quickWaMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-gold bg-champagne px-5 text-xs font-semibold uppercase tracking-wider text-espresso transition hover:bg-gold-light/50"
            >
              <span>Pintasan WhatsApp Admin (Pesan Otomatis)</span>
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>

          <div className="rounded-2xl border border-gold/40 bg-champagne/40 p-5 text-xs leading-relaxed text-espresso-soft">
            <p className="font-semibold text-espresso flex items-center gap-1.5">
              <Sparkles className="h-4 w-4 text-gold-dark" aria-hidden="true" />
              Alur Konfirmasi &amp; Aktivasi Portal Klien
            </p>
            <p className="mt-1">
              Setelah pengajuan diterima, tim planner kami mengonfirmasi tanggal melalui{" "}
              <Link href="/admin" className="font-semibold text-gold-dark underline">
                Panel Planner Kemari
              </Link>{" "}
              untuk menerbitkan Nomor Invoice &amp; PIN 6 digit Portal Klien Anda.
            </p>
          </div>
        </div>

        {/* Right Form or Success Card */}
        <div className="lg:col-span-7">
          {submitted ? (
            <div
              ref={statusRef}
              tabIndex={-1}
              role="status"
              aria-live="polite"
              className="rounded-3xl border border-emerald-300 bg-white p-8 shadow-lg sm:p-10 space-y-5"
            >
              <div className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-800">
                <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
              </div>
              <h2 className="font-serif text-3xl font-semibold text-espresso">
                Pengajuan Konsultasi Berhasil Dikirim
              </h2>
              <p className="text-sm leading-relaxed text-espresso-soft">
                Terima kasih, <strong>{submitted.groomName} &amp; {submitted.brideName}</strong>.
                Data rencana acara Anda pada tanggal{" "}
                <strong>{submitted.eventDate}</strong> di{" "}
                <strong>{submitted.city}</strong> telah tercatat dengan status{" "}
                <span className="rounded-full bg-champagne px-2.5 py-0.5 text-xs font-semibold text-gold-dark">
                  {submitted.status}
                </span>
                .
              </p>

              <div className="rounded-2xl bg-ivory p-4 text-sm space-y-1.5 border border-border-warm">
                <p>
                  <span className="text-muted">Paket Pilihan:</span>{" "}
                  <strong className="text-espresso">{submitted.packageName}</strong>
                </p>
                <p>
                  <span className="text-muted">Preferensi Venue:</span>{" "}
                  <strong className="text-espresso">{submitted.venuePreference}</strong>
                </p>
                <p>
                  <span className="text-muted">Estimasi Tamu:</span>{" "}
                  <strong className="text-espresso">{submitted.estimatedGuests} pax</strong>
                </p>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <a
                  href={buildWhatsAppLink(ADMIN_WA_NUMBER, quickWaMessage)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-2 rounded-full bg-gold-dark px-6 text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-gold-deep"
                >
                  <span>Lanjut Konfirmasi via WhatsApp</span>
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
                <Link
                  href="/admin"
                  className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border-warm bg-ivory px-6 text-xs font-semibold uppercase tracking-wider text-espresso hover:border-gold"
                >
                  Lihat di Panel Admin
                </Link>
                <button
                  type="button"
                  onClick={() => setSubmitted(null)}
                  className="inline-flex min-h-11 items-center rounded-full px-4 text-xs font-medium text-muted hover:text-espresso"
                >
                  Ajukan Jadwal Lain
                </button>
              </div>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              aria-labelledby="form-konsultasi-title"
              className="rounded-3xl border border-border-warm bg-white p-6 shadow-sm sm:p-10 space-y-5"
            >
              <h2
                id="form-konsultasi-title"
                className="font-serif text-2xl font-semibold text-espresso border-b border-border-warm pb-4"
              >
                Formulir Permintaan Konsultasi Pernikahan
              </h2>

              {errorMsg && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-900"
                >
                  {errorMsg}
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="groomName" className="block text-sm font-medium text-espresso">
                    Nama Calon Pengantin Pria <span aria-hidden="true" className="text-crimson-lux">*</span>
                  </label>
                  <input
                    id="groomName"
                    name="groomName"
                    type="text"
                    required
                    autoComplete="given-name"
                    value={groomName}
                    onChange={(e) => setGroomName(e.target.value)}
                    placeholder="Contoh: Bagus Pratama"
                    className="mt-1.5 min-h-12 w-full rounded-xl border border-border-warm bg-ivory px-4 text-base text-espresso"
                  />
                </div>
                <div>
                  <label htmlFor="brideName" className="block text-sm font-medium text-espresso">
                    Nama Calon Pengantin Wanita <span aria-hidden="true" className="text-crimson-lux">*</span>
                  </label>
                  <input
                    id="brideName"
                    name="brideName"
                    type="text"
                    required
                    value={brideName}
                    onChange={(e) => setBrideName(e.target.value)}
                    placeholder="Contoh: Kartika Sari"
                    className="mt-1.5 min-h-12 w-full rounded-xl border border-border-warm bg-ivory px-4 text-base text-espresso"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="whatsapp" className="block text-sm font-medium text-espresso">
                    Nomor WhatsApp Aktif <span aria-hidden="true" className="text-crimson-lux">*</span>
                  </label>
                  <input
                    id="whatsapp"
                    name="whatsapp"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    required
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    placeholder="0812-xxxx-xxxx"
                    className="mt-1.5 min-h-12 w-full rounded-xl border border-border-warm bg-ivory px-4 text-base text-espresso"
                  />
                </div>
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-espresso">
                    Alamat Email
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    autoCapitalize="none"
                    spellCheck={false}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@email.com"
                    className="mt-1.5 min-h-12 w-full rounded-xl border border-border-warm bg-ivory px-4 text-base text-espresso"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label htmlFor="eventDate" className="block text-sm font-medium text-espresso">
                    Rencana Tanggal Acara <span aria-hidden="true" className="text-crimson-lux">*</span>
                  </label>
                  <input
                    id="eventDate"
                    name="eventDate"
                    type="date"
                    required
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="mt-1.5 min-h-12 w-full rounded-xl border border-border-warm bg-ivory px-4 text-base text-espresso"
                  />
                </div>
                <div>
                  <label htmlFor="city" className="block text-sm font-medium text-espresso">
                    Kota / Area <span aria-hidden="true" className="text-crimson-lux">*</span>
                  </label>
                  <input
                    id="city"
                    name="city"
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="mt-1.5 min-h-12 w-full rounded-xl border border-border-warm bg-ivory px-4 text-base text-espresso"
                  />
                </div>
                <div>
                  <label htmlFor="estimatedGuests" className="block text-sm font-medium text-espresso">
                    Estimasi Tamu (Pax)
                  </label>
                  <input
                    id="estimatedGuests"
                    name="estimatedGuests"
                    type="number"
                    min={20}
                    max={3000}
                    value={estimatedGuests}
                    onChange={(e) => setEstimatedGuests(Number(e.target.value))}
                    className="mt-1.5 min-h-12 w-full rounded-xl border border-border-warm bg-ivory px-4 text-base text-espresso"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="packageId" className="block text-sm font-medium text-espresso">
                    Pilihan Paket Layanan
                  </label>
                  <select
                    id="packageId"
                    name="packageId"
                    value={packageId}
                    onChange={(e) => setPackageId(e.target.value)}
                    className="mt-1.5 min-h-12 w-full rounded-xl border border-border-warm bg-ivory px-4 text-base text-espresso"
                  >
                    {db.packages.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} — {formatIDR(p.price)}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="venuePreference" className="block text-sm font-medium text-espresso">
                    Preferensi Venue Surabaya (Opsional)
                  </label>
                  <input
                    id="venuePreference"
                    name="venuePreference"
                    type="text"
                    value={venuePreference}
                    onChange={(e) => setVenuePreference(e.target.value)}
                    placeholder="Misal: Hotel Majapahit / The Westin"
                    className="mt-1.5 min-h-12 w-full rounded-xl border border-border-warm bg-ivory px-4 text-base text-espresso"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="notes" className="block text-sm font-medium text-espresso">
                  Catatan Konsep, Adat, atau Kebutuhan Khusus
                </label>
                <textarea
                  id="notes"
                  name="notes"
                  rows={4}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Ceritakan konsep impian Anda (Adat Jawa, Modern Ballroom, Outdoor Garden, Tea Pai, dll.)"
                  className="mt-1.5 w-full rounded-xl border border-border-warm bg-ivory p-4 text-base text-espresso"
                />
              </div>

              <button
                type="submit"
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-gold-dark px-6 text-sm font-semibold uppercase tracking-wider text-white shadow-md transition hover:bg-gold-deep"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                <span>Kirim Pengajuan Konsultasi &amp; Booking</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
