"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { MapPin, Search, Star, ArrowRight } from "lucide-react";
import { useKemariDatabase } from "@/lib/store";
import { formatIDR } from "@/lib/format";
import type { VendorCategory } from "@/lib/types";

const CATEGORIES: ("Semua" | VendorCategory)[] = [
  "Semua",
  "Venue",
  "Katering",
  "Dekorasi",
  "MUA & Attire",
  "Dokumentasi",
  "Entertainment",
];

export function VendorView() {
  const { db } = useKemariDatabase();
  const [category, setCategory] = useState<"Semua" | VendorCategory>("Semua");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return db.vendors.filter((v) => {
      const publicOk =
        v.visibleOnPublic !== false && (v.status ?? "Aktif") === "Aktif";
      const catOk = category === "Semua" || v.category === category;
      const qOk =
        !q ||
        v.name.toLowerCase().includes(q) ||
        v.city.toLowerCase().includes(q) ||
        v.description.toLowerCase().includes(q);
      return publicOk && catOk && qOk;
    });
  }, [db.vendors, category, query]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold-dark">
          Direktori Rekanan Vendor
        </p>
        <h1 className="mt-2 font-serif text-4xl font-semibold text-espresso sm:text-5xl">
          Kurasi Vendor Pernikahan Terpercaya di Surabaya
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-espresso-soft sm:text-base">
          Setiap vendor dalam jaringan Kemari telah melalui standar evaluasi
          ketepatan waktu, kualitas estetika, dan pelayanan hospitality di
          berbagai perayaan Surabaya.
        </p>
      </div>

      {/* Search & Category Filter */}
      <div className="mt-10 space-y-4 rounded-2xl border border-border-warm bg-white p-5">
        <search>
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <label htmlFor="vendor-search" className="sr-only">
              Cari nama vendor atau lokasi di Surabaya
            </label>
            <input
              id="vendor-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari vendor, ballroom hotel, katering, atau area Surabaya..."
              className="min-h-12 w-full rounded-full border border-border-warm bg-ivory pl-11 pr-4 text-sm text-espresso placeholder:text-muted"
            />
          </div>
        </search>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Kategori vendor">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              aria-pressed={category === cat}
              className={`min-h-10 rounded-full px-4 text-xs font-semibold uppercase tracking-wider transition ${
                category === cat
                  ? "bg-gold-dark text-white"
                  : "border border-border-warm bg-ivory text-espresso-soft hover:border-gold"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Vendor Cards */}
      <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((vendor) => (
          <article
            key={vendor.id}
            className="flex flex-col overflow-hidden rounded-2xl border border-border-warm bg-white shadow-xs transition hover:shadow-lg"
          >
            <div className="relative h-52 w-full bg-champagne">
              <Image
                src={vendor.image}
                alt={vendor.name}
                fill
                sizes="(max-width: 768px) 100vw, 33vw"
                className="object-cover"
              />
              <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-gold-dark">
                {vendor.category}
              </span>
            </div>
            <div className="flex flex-1 flex-col p-6">
              <div className="flex items-center justify-between gap-2 text-xs text-muted">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-gold-dark" aria-hidden="true" />
                  {vendor.city}
                </span>
                <span className="inline-flex items-center gap-1 font-semibold text-espresso">
                  <Star className="h-3.5 w-3.5 fill-gold-dark text-gold-dark" aria-hidden="true" />
                  {vendor.rating.toFixed(1)}
                </span>
              </div>

              <h2 className="mt-2 font-serif text-2xl font-semibold text-espresso">
                {vendor.name}
              </h2>
              <p className="mt-1 font-mono text-xs font-semibold text-gold-dark">
                Mulai {formatIDR(vendor.priceStart)}
              </p>
              <p className="mt-2.5 text-sm leading-relaxed text-espresso-soft">
                {vendor.description}
              </p>
              <p className="mt-3 rounded-xl bg-ivory px-3 py-2 text-xs text-espresso-soft">
                {vendor.pricelistSummary}
              </p>

              <div className="mt-auto pt-5">
                <Link
                  href={`/konsultasi?venue=${encodeURIComponent(vendor.name)}`}
                  className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-gold/60 bg-white px-4 text-xs font-semibold uppercase tracking-wider text-espresso transition hover:bg-gold-dark hover:text-white hover:border-gold-dark"
                >
                  <span>Tanyakan Ketersediaan via Kemari</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
