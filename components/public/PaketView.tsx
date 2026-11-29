"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Clock, Sparkles, Users } from "lucide-react";
import { useKemariDatabase } from "@/lib/store";
import { formatIDR } from "@/lib/format";

export function PaketView() {
  const { db } = useKemariDatabase();

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold-dark">
          Katalog Paket &amp; Layanan
        </p>
        <h1 className="mt-2 font-serif text-4xl font-semibold text-espresso sm:text-5xl">
          Paket Wedding Organizer &amp; Planner Surabaya
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-espresso-soft sm:text-base">
          Setiap paket Kemari mencakup akses penuh ke Dashboard Pemantauan Klien,
          koordinasi tim lapangan berseragam tailored, dan pendampingan penuh
          di Surabaya, Sidoarjo, serta Gresik.
        </p>
      </div>

      <div className="mt-14 space-y-10">
        {db.packages.map((pkg) => (
          <article
            key={pkg.id}
            className={`grid overflow-hidden rounded-3xl border bg-white shadow-sm lg:grid-cols-12 ${
              pkg.featured
                ? "border-gold ring-1 ring-gold/30"
                : "border-border-warm"
            }`}
          >
            <div className="relative min-h-64 lg:col-span-5 bg-champagne">
              <Image
                src={pkg.image}
                alt={pkg.name}
                fill
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="object-cover"
              />
              {pkg.featured && (
                <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full border border-gold/40 bg-white/95 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-gold-dark shadow-xs">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  Rekomendasi Utama
                </span>
              )}
            </div>

            <div className="flex flex-col justify-between p-7 sm:p-10 lg:col-span-7">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="rounded-full bg-champagne px-3 py-1 text-xs font-semibold uppercase tracking-wider text-gold-dark">
                    {pkg.tier}
                  </span>
                  <p className="font-mono text-2xl font-bold text-espresso">
                    {formatIDR(pkg.price)}
                  </p>
                </div>

                <h2 className="mt-3 font-serif text-3xl font-semibold text-espresso">
                  {pkg.name}
                </h2>
                <p className="mt-1 text-sm font-medium text-gold-dark">
                  {pkg.tagline}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-espresso-soft">
                  {pkg.description}
                </p>

                <div className="mt-5 flex flex-wrap gap-4 border-y border-border-warm py-3.5 text-xs font-medium text-espresso">
                  <span className="inline-flex items-center gap-1.5">
                    <Users className="h-4 w-4 text-gold-dark" aria-hidden="true" />
                    {pkg.guestCapacity}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Sparkles className="h-4 w-4 text-gold-dark" aria-hidden="true" />
                    {pkg.crewCount}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-4 w-4 text-gold-dark" aria-hidden="true" />
                    {pkg.duration}
                  </span>
                </div>

                <div className="mt-5 grid gap-6 sm:grid-cols-2">
                  <div>
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">
                      Cakupan Utama
                    </h3>
                    <ul className="mt-2.5 space-y-2 text-sm text-espresso-soft">
                      {pkg.highlights.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <CheckCircle2
                            className="mt-0.5 h-4 w-4 shrink-0 text-gold-dark"
                            aria-hidden="true"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">
                      Tim &amp; Deliverables
                    </h3>
                    <ul className="mt-2.5 space-y-2 text-sm text-espresso-soft">
                      {pkg.deliverables.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <CheckCircle2
                            className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700"
                            aria-hidden="true"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-3 pt-4 border-t border-border-warm">
                <Link
                  href={`/konsultasi?paket=${pkg.id}`}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full bg-gold-dark px-6 text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-gold-deep"
                >
                  <span>Ajukan Booking Paket Ini</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/kalkulator"
                  className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border-warm bg-ivory px-5 text-xs font-semibold uppercase tracking-wider text-espresso hover:border-gold"
                >
                  Simulasi Total Anggaran
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Add-ons Section */}
      <section className="mt-20 rounded-3xl border border-border-warm bg-champagne p-8 sm:p-12">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold-dark">
            Layanan Tambahan (Add-Ons)
          </p>
          <h2 className="mt-2 font-serif text-3xl font-semibold text-espresso">
            Sempurnakan Rangkaian Prosesi Anda
          </h2>
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-2">
          {db.addOns.map((addon) => (
            <div
              key={addon.id}
              className="flex flex-col justify-between rounded-2xl border border-border-warm bg-white p-6"
            >
              <div>
                <div className="flex items-start justify-between gap-4">
                  <h3 className="font-serif text-xl font-semibold text-espresso">
                    {addon.name}
                  </h3>
                  <span className="shrink-0 font-mono text-sm font-bold text-gold-dark">
                    {formatIDR(addon.price)}
                  </span>
                </div>
                <p className="mt-1 text-xs uppercase tracking-wider text-muted">
                  Satuan: {addon.unit}
                </p>
                <p className="mt-2.5 text-sm text-espresso-soft">
                  {addon.description}
                </p>
              </div>
              <div className="mt-4 border-t border-border-warm/60 pt-3">
                <Link
                  href="/konsultasi"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-gold-dark hover:underline"
                >
                  <span>Tambahkan saat Konsultasi</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
