"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, Calculator, Sparkles } from "lucide-react";
import { useKemariDatabase } from "@/lib/store";
import { formatIDR } from "@/lib/format";

const VENUE_TIERS = [
  { id: "garden", label: "Intimate Garden / Heritage Hall Surabaya", price: 65000000 },
  { id: "hotel4", label: "Ballroom Hotel Bintang 4 Surabaya", price: 110000000 },
  { id: "hotel5", label: "Grand Ballroom Bintang 5 (Westin / Shangri-La / Majapahit)", price: 210000000 },
];

const CATERING_TIERS = [
  { id: "buffet-silver", label: "Buffet & 3 Stall Pilihan (Rp 240.000/pax)", perPax: 240000 },
  { id: "buffet-gold", label: "Buffet & 5 Stall Signature (Rp 320.000/pax)", perPax: 320000 },
  { id: "plated", label: "VIP Plated / Chinese Banquet (Rp 485.000/pax)", perPax: 485000 },
];

const DECOR_TIERS = [
  { id: "minimal", label: "Botanical Minimalist Ivory", price: 38000000 },
  { id: "couture", label: "Floral Couture & Crystal Lighting", price: 75000000 },
  { id: "royal", label: "3D Architectural Royal Stage", price: 145000000 },
];

export function KalkulatorView() {
  const { db } = useKemariDatabase();
  const [guests, setGuests] = useState(400);
  const [venueId, setVenueId] = useState("hotel5");
  const [cateringId, setCateringId] = useState("buffet-gold");
  const [decorId, setDecorId] = useState("couture");
  const [packageId, setPackageId] = useState("pkg-all-in");
  const [includeMua, setIncludeMua] = useState(true);
  const [includeDoc, setIncludeDoc] = useState(true);
  const [includeMusic, setIncludeMusic] = useState(true);

  const selectedVenue = VENUE_TIERS.find((v) => v.id === venueId) || VENUE_TIERS[0];
  const selectedCatering =
    CATERING_TIERS.find((c) => c.id === cateringId) || CATERING_TIERS[0];
  const selectedDecor = DECOR_TIERS.find((d) => d.id === decorId) || DECOR_TIERS[0];
  const selectedPkg =
    db.packages.find((p) => p.id === packageId) || db.packages[0];

  const breakdown = useMemo(() => {
    const venueCost = selectedVenue.price;
    const cateringCost = guests * selectedCatering.perPax;
    const decorCost = selectedDecor.price;
    const muaCost = includeMua ? 30000000 : 0;
    const docCost = includeDoc ? 32000000 : 0;
    const musicCost = includeMusic ? 16000000 : 0;
    const woCost =
      selectedPkg.tier === "All-In" || selectedPkg.tier === "Royal Signature"
        ? 45000000
        : selectedPkg.price;

    const total =
      venueCost +
      cateringCost +
      decorCost +
      muaCost +
      docCost +
      musicCost +
      woCost;

    return {
      venueCost,
      cateringCost,
      decorCost,
      muaCost,
      docCost,
      musicCost,
      woCost,
      total,
    };
  }, [
    guests,
    selectedVenue,
    selectedCatering,
    selectedDecor,
    selectedPkg,
    includeMua,
    includeDoc,
    includeMusic,
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold-dark">
          Simulasi Anggaran Pernikahan
        </p>
        <h1 className="mt-2 font-serif text-4xl font-semibold text-espresso sm:text-5xl">
          Kalkulator Estimasi Biaya Pernikahan Surabaya
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-espresso-soft sm:text-base">
          Rencanakan anggaran secara realistis berdasarkan jumlah tamu, tipe
          venue Surabaya, kelas katering, dekorasi, dan layanan Wedding Organizer.
        </p>
      </div>

      <div className="mt-12 grid gap-8 lg:grid-cols-12">
        {/* Controls */}
        <div className="space-y-6 rounded-3xl border border-border-warm bg-white p-6 sm:p-8 lg:col-span-7">
          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="guest-slider" className="text-sm font-semibold text-espresso">
                Estimasi Jumlah Tamu Undangan
              </label>
              <span className="font-mono text-lg font-bold text-gold-dark">
                {guests} Pax
              </span>
            </div>
            <input
              id="guest-slider"
              type="range"
              min={50}
              max={1500}
              step={25}
              value={guests}
              onChange={(e) => setGuests(Number(e.target.value))}
              className="mt-3 w-full accent-gold-dark"
            />
            <div className="mt-1 flex justify-between text-xs text-muted">
              <span>50 Tamu (Intimate)</span>
              <span>500 Tamu</span>
              <span>1.500 Tamu (Grand)</span>
            </div>
          </div>

          <div>
            <label htmlFor="calc-package" className="block text-sm font-semibold text-espresso">
              Pilihan Pendampingan Kemari WO
            </label>
            <select
              id="calc-package"
              value={packageId}
              onChange={(e) => setPackageId(e.target.value)}
              className="mt-2 min-h-12 w-full rounded-xl border border-border-warm bg-ivory px-4 text-sm text-espresso"
            >
              {db.packages.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.crewCount})
                </option>
              ))}
            </select>
          </div>

          <fieldset className="space-y-2.5">
            <legend className="text-sm font-semibold text-espresso">
              Kategori Venue di Surabaya
            </legend>
            {VENUE_TIERS.map((tier) => (
              <label
                key={tier.id}
                className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl border p-3.5 text-sm transition ${
                  venueId === tier.id
                    ? "border-gold bg-champagne/40 font-medium"
                    : "border-border-warm bg-ivory/60"
                }`}
              >
                <span className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="venue-tier"
                    checked={venueId === tier.id}
                    onChange={() => setVenueId(tier.id)}
                    className="accent-gold-dark"
                  />
                  <span>{tier.label}</span>
                </span>
                <span className="font-mono text-xs font-semibold text-espresso">
                  {formatIDR(tier.price)}
                </span>
              </label>
            ))}
          </fieldset>

          <fieldset className="space-y-2.5">
            <legend className="text-sm font-semibold text-espresso">
              Kelas Katering &amp; Jamuan
            </legend>
            {CATERING_TIERS.map((tier) => (
              <label
                key={tier.id}
                className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl border p-3.5 text-sm transition ${
                  cateringId === tier.id
                    ? "border-gold bg-champagne/40 font-medium"
                    : "border-border-warm bg-ivory/60"
                }`}
              >
                <span className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="catering-tier"
                    checked={cateringId === tier.id}
                    onChange={() => setCateringId(tier.id)}
                    className="accent-gold-dark"
                  />
                  <span>{tier.label}</span>
                </span>
                <span className="font-mono text-xs font-semibold text-espresso">
                  {formatIDR(tier.perPax * guests)}
                </span>
              </label>
            ))}
          </fieldset>

          <fieldset className="space-y-2.5">
            <legend className="text-sm font-semibold text-espresso">
              Konsep Dekorasi &amp; Pencahayaan
            </legend>
            {DECOR_TIERS.map((tier) => (
              <label
                key={tier.id}
                className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl border p-3.5 text-sm transition ${
                  decorId === tier.id
                    ? "border-gold bg-champagne/40 font-medium"
                    : "border-border-warm bg-ivory/60"
                }`}
              >
                <span className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="decor-tier"
                    checked={decorId === tier.id}
                    onChange={() => setDecorId(tier.id)}
                    className="accent-gold-dark"
                  />
                  <span>{tier.label}</span>
                </span>
                <span className="font-mono text-xs font-semibold text-espresso">
                  {formatIDR(tier.price)}
                </span>
              </label>
            ))}
          </fieldset>

          <fieldset className="space-y-2.5">
            <legend className="text-sm font-semibold text-espresso">
              Komponen Vendor Pendukung
            </legend>
            <div className="grid gap-2.5 sm:grid-cols-3">
              <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-border-warm bg-ivory p-3 text-xs font-medium">
                <input
                  type="checkbox"
                  checked={includeMua}
                  onChange={(e) => setIncludeMua(e.target.checked)}
                  className="accent-gold-dark"
                />
                <span>MUA &amp; Busana (Rp 30 Jt)</span>
              </label>
              <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-border-warm bg-ivory p-3 text-xs font-medium">
                <input
                  type="checkbox"
                  checked={includeDoc}
                  onChange={(e) => setIncludeDoc(e.target.checked)}
                  className="accent-gold-dark"
                />
                <span>Foto &amp; Cinema (Rp 32 Jt)</span>
              </label>
              <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-border-warm bg-ivory p-3 text-xs font-medium">
                <input
                  type="checkbox"
                  checked={includeMusic}
                  onChange={(e) => setIncludeMusic(e.target.checked)}
                  className="accent-gold-dark"
                />
                <span>Live Band &amp; MC (Rp 16 Jt)</span>
              </label>
            </div>
          </fieldset>
        </div>

        {/* Summary Sticky Card */}
        <div className="lg:col-span-5">
          <div className="sticky top-24 rounded-3xl border border-gold/50 bg-gradient-to-b from-champagne/80 via-ivory to-white p-7 text-espresso shadow-lg sm:p-8">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-gold-dark">
              <Calculator className="h-4 w-4" aria-hidden="true" />
              <span>Ringkasan Estimasi Biaya</span>
            </div>
            <p className="mt-3 font-serif text-3xl font-semibold text-espresso sm:text-4xl">
              {formatIDR(breakdown.total)}
            </p>
            <p className="mt-1 text-xs text-muted">
              Estimasi untuk {guests} tamu di Surabaya • Dapat disesuaikan saat konsultasi
            </p>

            <dl className="mt-6 space-y-3 border-y border-border-warm py-5 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-espresso-soft">{selectedVenue.label}</dt>
                <dd className="shrink-0 font-mono font-semibold text-espresso">{formatIDR(breakdown.venueCost)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-espresso-soft">Katering ({guests} pax)</dt>
                <dd className="font-mono font-semibold text-espresso">{formatIDR(breakdown.cateringCost)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-espresso-soft">Dekorasi &amp; Lighting</dt>
                <dd className="font-mono font-semibold text-espresso">{formatIDR(breakdown.decorCost)}</dd>
              </div>
              {includeMua && (
                <div className="flex justify-between">
                  <dt className="text-espresso-soft">MUA &amp; Busana Pengantin</dt>
                  <dd className="font-mono font-semibold text-espresso">{formatIDR(breakdown.muaCost)}</dd>
                </div>
              )}
              {includeDoc && (
                <div className="flex justify-between">
                  <dt className="text-espresso-soft">Dokumentasi Foto &amp; Video</dt>
                  <dd className="font-mono font-semibold text-espresso">{formatIDR(breakdown.docCost)}</dd>
                </div>
              )}
              {includeMusic && (
                <div className="flex justify-between">
                  <dt className="text-espresso-soft">Entertainment &amp; MC</dt>
                  <dd className="font-mono font-semibold text-espresso">{formatIDR(breakdown.musicCost)}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-espresso-soft">Jasa Kemari WO ({selectedPkg.tier})</dt>
                <dd className="font-mono font-semibold text-espresso">{formatIDR(breakdown.woCost)}</dd>
              </div>
            </dl>

            <div className="mt-6 rounded-2xl border border-gold/30 bg-white/80 p-4 text-xs text-espresso-soft flex items-start gap-2.5">
              <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-gold-dark" aria-hidden="true" />
              <p>
                Simpan hasil simulasi ini dan lanjutkan ke form konsultasi agar
                tim planner kami menyiapkan proposal vendor Surabaya yang paling
                efisien untuk Anda.
              </p>
            </div>

            <Link
              href={`/konsultasi?paket=${packageId}&tamu=${guests}&estimasi=${breakdown.total}`}
              className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-gold-dark px-6 text-xs font-semibold uppercase tracking-wider text-white shadow-sm transition hover:bg-gold-deep"
            >
              <span>Ajukan Konsultasi dengan Estimasi Ini</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
