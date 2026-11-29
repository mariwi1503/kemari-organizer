"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, CheckCircle2, MapPin, Users } from "lucide-react";
import { useKemariDatabase } from "@/lib/store";
import { ModalDialog } from "@/components/ModalDialog";
import type { PortfolioItem, PortfolioTheme } from "@/lib/types";

export function PortofolioView() {
  const { db } = useKemariDatabase();
  const [themeFilter, setThemeFilter] = useState<"Semua" | PortfolioTheme>("Semua");
  const [venueFilter, setVenueFilter] = useState<string>("Semua");
  const [selected, setSelected] = useState<PortfolioItem | null>(null);

  const venues = useMemo(
    () => ["Semua", ...Array.from(new Set(db.portfolio.map((p) => p.venue)))],
    [db.portfolio]
  );

  const items = useMemo(() => {
    return db.portfolio.filter((item) => {
      const matchTheme = themeFilter === "Semua" || item.theme === themeFilter;
      const matchVenue = venueFilter === "Semua" || item.venue === venueFilter;
      return matchTheme && matchVenue;
    });
  }, [db.portfolio, themeFilter, venueFilter]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold-dark">
          Portofolio &amp; Galeri Acara
        </p>
        <h1 className="mt-2 font-serif text-4xl font-semibold text-espresso sm:text-5xl">
          Karya Pernikahan Terkurasi di Surabaya
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-espresso-soft sm:text-base">
          Telusuri dokumentasi pernikahan Adat Jawa, Resepsi Ballroom Modern,
          hingga Intimate Outdoor Garden yang telah kami wujudkan bersama para
          pasangan pengantin.
        </p>
      </div>

      {/* Filters */}
      <div className="mt-10 flex flex-col gap-4 rounded-2xl border border-border-warm bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter tema">
          {(["Semua", "Adat", "Modern", "Outdoor"] as const).map((theme) => (
            <button
              key={theme}
              type="button"
              onClick={() => setThemeFilter(theme)}
              aria-pressed={themeFilter === theme}
              className={`min-h-10 rounded-full px-4 text-xs font-semibold uppercase tracking-wider transition ${
                themeFilter === theme
                  ? "bg-gold-dark text-white"
                  : "border border-border-warm bg-ivory text-espresso-soft hover:border-gold"
              }`}
            >
              {theme}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="venue-filter" className="text-xs font-semibold uppercase tracking-wider text-muted">
            Venue:
          </label>
          <select
            id="venue-filter"
            value={venueFilter}
            onChange={(e) => setVenueFilter(e.target.value)}
            className="min-h-10 rounded-full border border-border-warm bg-ivory px-4 text-sm text-espresso"
          >
            {venues.map((v) => (
              <option key={v} value={v}>
                {v}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Gallery Grid */}
      {items.length === 0 ? (
        <div className="mt-12 rounded-2xl border border-border-warm bg-white p-12 text-center">
          <p className="font-serif text-2xl text-espresso">
            Tidak ada portofolio yang cocok dengan filter tersebut.
          </p>
          <button
            type="button"
            onClick={() => {
              setThemeFilter("Semua");
              setVenueFilter("Semua");
            }}
            className="mt-4 rounded-full bg-gold-dark px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white"
          >
            Reset Filter
          </button>
        </div>
      ) : (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <article
              key={item.id}
              className="group overflow-hidden rounded-2xl border border-border-warm bg-white shadow-xs transition hover:shadow-xl"
            >
              <button
                type="button"
                onClick={() => setSelected(item)}
                className="block w-full text-left"
              >
                <div className="relative h-72 w-full overflow-hidden bg-champagne">
                  <Image
                    src={item.coverImage}
                    alt={`${item.couple} — ${item.venue}`}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover transition duration-500 group-hover:scale-105"
                  />
                  <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-espresso">
                    {item.theme}
                  </span>
                </div>
                <div className="p-6">
                  <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-gold-dark">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                      {item.venue}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Users className="h-3.5 w-3.5" aria-hidden="true" />
                      {item.guestCount} Tamu
                    </span>
                  </div>
                  <h2 className="mt-2 font-serif text-2xl font-semibold text-espresso">
                    {item.couple}
                  </h2>
                  <p className="mt-1 text-sm font-medium text-espresso-soft">
                    {item.title}
                  </p>
                  <p className="mt-3 text-xs text-muted">{item.dateLabel}</p>
                </div>
              </button>
            </article>
          ))}
        </div>
      )}

      {/* Detail Lightbox */}
      <ModalDialog
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected ? selected.couple : ""}
        subtitle={
          selected
            ? `${selected.venue} • ${selected.city} • ${selected.dateLabel}`
            : undefined
        }
        maxWidthClass="max-w-3xl"
      >
        {selected && (
          <div className="space-y-5">
            <div className="grid gap-3 sm:grid-cols-3">
              {selected.gallery.map((url, idx) => (
                <div key={idx} className="relative h-52 overflow-hidden rounded-xl">
                  <Image
                    src={url}
                    alt={`${selected.couple} dokumentasi ${idx + 1}`}
                    fill
                    sizes="(max-width: 768px) 100vw, 250px"
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
            <div>
              <span className="rounded-full bg-champagne px-3 py-1 text-xs font-semibold uppercase tracking-wider text-gold-dark">
                Tema {selected.theme} • {selected.guestCount} Tamu
              </span>
              <h2 className="mt-2 font-serif text-2xl font-semibold text-espresso">
                {selected.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-espresso-soft">
                {selected.story}
              </p>
            </div>
            <ul className="space-y-2 rounded-xl bg-ivory p-4 text-sm">
              {selected.highlights.map((h) => (
                <li key={h} className="flex items-start gap-2 text-espresso">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-gold-dark" aria-hidden="true" />
                  <span>{h}</span>
                </li>
              ))}
            </ul>
            <div className="flex justify-end">
              <Link
                href="/konsultasi"
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-gold-dark px-6 text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-gold-deep"
              >
                <span>Rencanakan Konsep Ini</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        )}
      </ModalDialog>
    </div>
  );
}
