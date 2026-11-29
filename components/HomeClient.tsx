"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  Award,
  Calculator,
  CalendarCheck,
  CheckCircle2,
  ChevronDown,
  KeyRound,
  MapPin,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
} from "lucide-react";
import { useKemariDatabase } from "@/lib/store";
import { UNSPLASH_IMAGES } from "@/lib/seed";
import {
  ADMIN_WA_NUMBER,
  buildWhatsAppLink,
  formatDateID,
  formatIDR,
} from "@/lib/format";
import { ModalDialog } from "./ModalDialog";
import type { PortfolioItem, PortfolioTheme } from "@/lib/types";

export function HomeClient() {
  const { db } = useKemariDatabase();
  const [themeFilter, setThemeFilter] = useState<"Semua" | PortfolioTheme>("Semua");
  const [selectedPortfolio, setSelectedPortfolio] = useState<PortfolioItem | null>(
    null
  );
  const [openFaqId, setOpenFaqId] = useState<string>(db.faqs[0]?.id || "faq-1");

  const filteredPortfolio =
    themeFilter === "Semua"
      ? db.portfolio.slice(0, 6)
      : db.portfolio.filter((p) => p.theme === themeFilter);

  const featuredVendors = db.vendors
    .filter(
      (v) => (v.status ?? "Aktif") === "Aktif" && v.visibleOnPublic !== false
    )
    .sort((a, b) => Number(Boolean(b.isPriority)) - Number(Boolean(a.isPriority)))
    .slice(0, 4);

  const waConsultationHref = buildWhatsAppLink(
    ADMIN_WA_NUMBER,
    "Halo Kemari Wedding Organizer Surabaya, kami tertarik menjadwalkan konsultasi rencana pernikahan."
  );

  return (
    <>
      {/* 1. Hero Section */}
      <section className="relative flex min-h-[78vh] items-center justify-center overflow-hidden border-b border-border-warm text-white">
        <div className="absolute inset-0">
          <Image
            src={UNSPLASH_IMAGES.heroArch}
            alt="Dekorasi upacara pernikahan mewah bernuansa ivory dan emas oleh Kemari Wedding Organizer Surabaya"
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
          {/* Lapisan gelap gradien halus agar foto tetap jernih dan teks putih terjaga kontrasnya */}
          <div className="absolute inset-0 bg-gradient-to-b from-[#1c1815]/55 via-[#1c1815]/42 to-[#1c1815]/60" />
        </div>

        <div className="relative mx-auto max-w-4xl px-4 py-20 text-center sm:px-6 sm:py-28 lg:px-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-[#1c1815]/55 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.24em] text-white backdrop-blur-xs">
            <MapPin className="h-3.5 w-3.5 text-gold-light" aria-hidden="true" />
            <span>Pernikahan Surabaya</span>
          </div>

          <h1 className="mt-6 font-serif text-4xl font-medium leading-[1.12] tracking-tight text-white drop-shadow-sm sm:text-6xl lg:text-[4.25rem]">
            Hari Pernikahan Lebih Tenang — Wedding Planner di Surabaya
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-white/95 sm:text-lg">
            Kemari Wedding Organizer menata setiap detail acara dan kurasi vendor
            terbaik Surabaya bersama Dashboard Klien terpadu, agar Anda dapat
            menikmati hari yang paling berarti.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
            <Link
              href="/konsultasi"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-gold-dark px-7 text-sm font-semibold tracking-wide text-white shadow-md transition hover:bg-gold-deep"
            >
              <span>Atur Konsultasi</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/login"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-white/80 bg-[#1c1815]/45 px-7 text-sm font-semibold tracking-wide text-white backdrop-blur-xs transition hover:bg-white hover:text-espresso"
            >
              <KeyRound className="h-4 w-4" aria-hidden="true" />
              <span>Login Klien</span>
            </Link>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-2.5 text-xs text-white/95">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-[#1c1815]/40 px-3.5 py-1.5 backdrop-blur-xs">
              <Star className="h-3.5 w-3.5 fill-gold-light text-gold-light" aria-hidden="true" />
              <span className="font-semibold">4.9</span>
              <span className="text-white/80">Rating Klien</span>
            </span>
            {[
              "Perencanaan personal",
              "Vendor pilihan Surabaya",
              "Koordinasi hari acara",
            ].map((pill) => (
              <span
                key={pill}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-[#1c1815]/40 px-3.5 py-1.5 backdrop-blur-xs"
              >
                <CheckCircle2 className="h-3.5 w-3.5 text-gold-light" aria-hidden="true" />
                <span>{pill}</span>
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Keunggulan Layanan */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold-dark">
            Filosofi &amp; Keunggulan Kemari
          </p>
          <h2 className="mt-2 font-serif text-3xl font-semibold text-espresso sm:text-5xl">
            Standar Kurasi &amp; Eksekusi Kelas Atas di Surabaya
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-espresso-soft sm:text-base">
            Kami memadukan kepekaan estetika editorial, kedisiplinan rundown
            ala perhotelan bintang lima, dan transparansi penuh melalui portal
            klien digital.
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: Sparkles,
              title: "Konsep & Estetika Bespoke",
              desc: "Setiap pernikahan dirancang unik—dari Adat Jawa keraton, Tea Pai elegan, hingga garden soirée modern.",
            },
            {
              icon: ShieldCheck,
              title: "Dashboard Klien Real-Time",
              desc: "Pantau hitung mundur Hari-H, checklist tugas, realisasi budget, RSVP tamu, hingga kwitansi PDF dalam satu portal.",
            },
            {
              icon: Award,
              title: "Rekanan Venue & Vendor Terbaik",
              desc: "Kemitraan resmi bersama hotel & venue terkemuka Surabaya seperti Hotel Majapahit, The Westin, dan Shangri-La.",
            },
            {
              icon: Users,
              title: "Show Calling & Tim Tersertifikasi",
              desc: "Crew berseragam tailored luxury dengan protokol VVIP, manajemen keluarga besar, dan komunikasi HT terkoordinasi.",
            },
          ].map((item) => (
            <article
              key={item.title}
              className="group rounded-2xl border border-border-warm bg-white p-7 shadow-xs transition hover:-translate-y-0.5 hover:border-gold/70 hover:shadow-md"
            >
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-champagne text-gold-dark">
                <item.icon className="h-6 w-6" aria-hidden="true" />
              </div>
              <h3 className="mt-5 font-serif text-xl font-semibold text-espresso">
                {item.title}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-espresso-soft">
                {item.desc}
              </p>
            </article>
          ))}
        </div>
      </section>

      <div className="gold-divider mx-auto max-w-6xl" />

      {/* 3. Katalog Paket Layanan */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold-dark">
              Katalog Paket Pernikahan
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-espresso sm:text-5xl">
              Pilihan Paket Terkurasi untuk Setiap Skala Selebrasi
            </h2>
          </div>
          <Link
            href="/paket"
            className="inline-flex items-center gap-2 text-sm font-semibold text-gold-dark hover:underline"
          >
            <span>Lihat Semua Paket &amp; Add-Ons</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {db.packages.map((pkg) => (
            <article
              key={pkg.id}
              className={`flex flex-col overflow-hidden rounded-2xl border bg-white shadow-xs transition hover:shadow-lg ${
                pkg.featured
                  ? "border-gold ring-1 ring-gold/30"
                  : "border-border-warm"
              }`}
            >
              <div className="relative h-48 w-full overflow-hidden bg-champagne">
                <Image
                  src={pkg.image}
                  alt={pkg.name}
                  fill
                  sizes="(max-width: 768px) 100vw, 25vw"
                  className="object-cover transition duration-500 hover:scale-105"
                />
                {pkg.featured && (
                  <span className="absolute left-3 top-3 rounded-full border border-gold/40 bg-white/95 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-gold-dark shadow-xs">
                    Paling Diminati
                  </span>
                )}
              </div>
              <div className="flex flex-1 flex-col p-6">
                <p className="text-[11px] font-semibold uppercase tracking-widest text-gold-dark">
                  {pkg.tier} • {pkg.guestCapacity}
                </p>
                <h3 className="mt-1.5 font-serif text-2xl font-semibold text-espresso">
                  <Link href="/paket" className="hover:text-gold-dark transition">
                    {pkg.name}
                  </Link>
                </h3>
                <p className="mt-2 font-mono text-lg font-bold text-espresso">
                  {formatIDR(pkg.price)}
                </p>
                <p className="mt-2.5 text-sm text-espresso-soft line-clamp-3">
                  {pkg.description}
                </p>
                <ul className="mt-4 space-y-2 border-t border-border-warm pt-4 text-xs text-espresso-soft">
                  {pkg.highlights.slice(0, 3).map((hl) => (
                    <li key={hl} className="flex items-start gap-2">
                      <CheckCircle2
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-dark"
                        aria-hidden="true"
                      />
                      <span>{hl}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-auto space-y-2.5 pt-6 text-center">
                  <Link
                    href={`/konsultasi?paket=${pkg.id}`}
                    className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-gold-dark px-4 text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-gold-deep"
                  >
                    <span>Pilih Paket Ini</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                  <Link
                    href="/paket"
                    className="inline-block text-xs font-medium text-gold-dark hover:underline"
                  >
                    Lihat rincian paket lengkap
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 4. Portofolio & Galeri Acara */}
      <section className="bg-champagne py-20 border-y border-border-warm">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold-dark">
                Portofolio &amp; Galeri Acara
              </p>
              <h2 className="mt-2 font-serif text-3xl font-semibold text-espresso sm:text-5xl">
                Jejak Selebrasi di Venue Ikonik Surabaya
              </h2>
            </div>

            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter tema portofolio">
              {(["Semua", "Adat", "Modern", "Outdoor"] as const).map((theme) => (
                <button
                  key={theme}
                  type="button"
                  onClick={() => setThemeFilter(theme)}
                  aria-pressed={themeFilter === theme}
                  className={`min-h-10 rounded-full px-4 text-xs font-semibold uppercase tracking-wider transition ${
                    themeFilter === theme
                      ? "bg-gold-dark text-white shadow-xs"
                      : "border border-border-warm bg-white text-espresso-soft hover:border-gold"
                  }`}
                >
                  {theme}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredPortfolio.map((item) => (
              <article
                key={item.id}
                className="group overflow-hidden rounded-2xl border border-border-warm bg-white shadow-xs transition hover:shadow-lg"
              >
                <button
                  type="button"
                  onClick={() => setSelectedPortfolio(item)}
                  className="block w-full text-left"
                >
                  <div className="relative h-64 w-full overflow-hidden">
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
                    <p className="text-xs font-medium text-gold-dark">
                      {item.venue} • {item.guestCount} Tamu
                    </p>
                    <h3 className="mt-1 font-serif text-2xl font-semibold text-espresso">
                      {item.couple}
                    </h3>
                    <p className="mt-2 text-sm text-espresso-soft line-clamp-2">
                      {item.title}
                    </p>
                  </div>
                </button>
              </article>
            ))}
          </div>

          <div className="mt-10 text-center">
            <Link
              href="/portofolio"
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-gold/60 bg-white px-6 text-xs font-semibold uppercase tracking-wider text-espresso transition hover:bg-gold-dark hover:text-white hover:border-gold-dark"
            >
              <span>Jelajahi Seluruh Galeri Portofolio</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* 5. Vendor Partners + Interactive Calculator Callout */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5 space-y-5">
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold-dark">
              Direktori Rekanan Surabaya
            </p>
            <h2 className="font-serif text-3xl font-semibold text-espresso sm:text-4xl">
              Jaringan Vendor Teruji &amp; Kalkulator Estimasi Transparan
            </h2>
            <p className="text-sm leading-relaxed text-espresso-soft sm:text-base">
              Kami hanya bermitra dengan venue hotel bintang lima, dekorator floral
              couture, katering higienis, dan tim dokumentasi editorial terbaik di
              Surabaya. Hitung perkiraan anggaran pernikahan Anda secara interaktif
              sebelum sesi konsultasi.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/kalkulator"
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-gold-dark px-6 text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-gold-deep"
              >
                <Calculator className="h-4 w-4" aria-hidden="true" />
                <span>Buka Kalkulator Biaya</span>
              </Link>
              <Link
                href="/vendor"
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border-warm bg-white px-6 text-xs font-semibold uppercase tracking-wider text-espresso transition hover:border-gold"
              >
                <span>Lihat Direktori Vendor</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7 grid gap-4 sm:grid-cols-2">
            {featuredVendors.map((vendor) => (
              <div
                key={vendor.id}
                className="flex items-start gap-4 rounded-2xl border border-border-warm bg-white p-4 shadow-xs"
              >
                <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-champagne">
                  <Image
                    src={vendor.image}
                    alt={vendor.name}
                    fill
                    sizes="80px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <span className="text-[10px] font-semibold uppercase tracking-widest text-gold-dark">
                    {vendor.category}
                  </span>
                  <h3 className="font-serif text-lg font-semibold text-espresso truncate">
                    {vendor.name}
                  </h3>
                  <p className="text-xs text-muted">{vendor.city}</p>
                  <p className="mt-1 text-xs font-medium text-espresso-soft">
                    {vendor.pricelistSummary}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Testimonials & FAQ */}
      <section className="border-y border-border-warm bg-champagne/75 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold-dark">
              Cerita Pasangan Kemari
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-espresso sm:text-5xl">
              Kepercayaan Keluarga di Hari Paling Berharga
            </h2>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {db.testimonials.map((t) => (
              <blockquote
                key={t.id}
                className="flex flex-col justify-between rounded-2xl border border-border-warm bg-white p-7 shadow-xs"
              >
                <div>
                  <div className="flex items-center gap-1 text-gold-dark">
                    {Array.from({ length: t.rating }).map((_, idx) => (
                      <Star
                        key={idx}
                        className="h-4 w-4 fill-gold-dark text-gold-dark"
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                  <p className="mt-4 font-serif text-lg italic leading-relaxed text-espresso">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                </div>
                <footer className="mt-6 flex items-center gap-3 border-t border-border-warm pt-4">
                  <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full">
                    <Image
                      src={t.image}
                      alt={t.couple}
                      fill
                      sizes="48px"
                      className="object-cover"
                    />
                  </div>
                  <div>
                    <p className="font-semibold text-sm text-espresso">{t.couple}</p>
                    <p className="text-xs text-muted">
                      {t.venue} • {t.dateLabel}
                    </p>
                  </div>
                </footer>
              </blockquote>
            ))}
          </div>

          {/* FAQ Accordion */}
          <div className="mt-20 grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold-dark">
                Pertanyaan Umum (FAQ)
              </p>
              <h2 className="mt-2 font-serif text-3xl font-semibold text-espresso sm:text-4xl">
                Cara Kerja Kemari &amp; Portal Klien
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-espresso-soft">
                Pelajari bagaimana sistem penjadwalan, kurasi vendor, dan akses
                Dashboard Klien Kemari bekerja untuk menjaga pernikahan Anda bebas
                stres.
              </p>
            </div>
            <div className="lg:col-span-7 space-y-3">
              {db.faqs.map((faq) => {
                const isOpen = openFaqId === faq.id;
                return (
                  <div
                    key={faq.id}
                    className="rounded-2xl border border-border-warm bg-white shadow-xs overflow-hidden"
                  >
                    <h3>
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setOpenFaqId(isOpen ? "" : faq.id)}
                        className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left font-medium text-espresso hover:bg-ivory/70"
                      >
                        <span className="font-serif text-lg font-semibold">
                          {faq.question}
                        </span>
                        <ChevronDown
                          className={`h-5 w-5 shrink-0 text-gold-dark transition-transform ${
                            isOpen ? "rotate-180" : ""
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                    </h3>
                    {isOpen && (
                      <div className="border-t border-border-warm bg-ivory/70 px-6 py-4 text-sm leading-relaxed text-espresso-soft">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 7. Jurnal / Blog Highlights & CTA */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold-dark">
              Jurnal Persiapan Pernikahan
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-espresso sm:text-4xl">
              Wawasan &amp; Inspirasi dari Tim Planner Surabaya
            </h2>
          </div>
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 text-sm font-semibold text-gold-dark hover:underline"
          >
            <span>Baca Semua Artikel</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {db.blogPosts.slice(0, 3).map((post) => (
            <article
              key={post.id}
              className="overflow-hidden rounded-2xl border border-border-warm bg-white shadow-xs transition hover:shadow-md"
            >
              <Link href={`/blog/${post.slug}`} className="block">
                <div className="relative h-48 w-full overflow-hidden">
                  <Image
                    src={post.coverImage}
                    alt={post.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover transition duration-500 hover:scale-105"
                  />
                </div>
                <div className="p-6">
                  <p className="text-[11px] font-semibold uppercase tracking-widest text-gold-dark">
                    {post.category} • {formatDateID(post.publishedAt)} • {post.readTime}
                  </p>
                  <h3 className="mt-2 font-serif text-xl font-semibold text-espresso line-clamp-2">
                    {post.title}
                  </h3>
                  <p className="mt-2 text-sm text-espresso-soft line-clamp-2">
                    {post.excerpt}
                  </p>
                </div>
              </Link>
            </article>
          ))}
        </div>

        {/* Final Consultation CTA Banner */}
        <div className="mt-20 rounded-3xl border border-gold/50 bg-gradient-to-br from-champagne via-ivory to-champagne-deep p-8 text-espresso shadow-md sm:p-14">
          <div className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-2xl space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold-dark">
                Konsultasi Privat — Atelier Surabaya Barat
              </p>
              <h2 className="font-serif text-3xl font-semibold text-espresso sm:text-4xl">
                Siap Mengunci Tanggal Pernikahan Impian Anda di Surabaya?
              </h2>
              <p className="text-sm text-espresso-soft sm:text-base">
                Jadwalkan sesi diskusi pertama bersama Senior Wedding Planner kami
                untuk pengecekan tanggal venue, estimasi anggaran, dan demo
                Dashboard Klien secara langsung.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link
                href="/konsultasi"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-gold-dark px-7 text-sm font-semibold uppercase tracking-wider text-white shadow-sm transition hover:bg-gold-deep"
              >
                <CalendarCheck className="h-4 w-4" aria-hidden="true" />
                <span>Ajukan Konsultasi</span>
              </Link>
              <a
                href={waConsultationHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-12 items-center justify-center rounded-full border border-gold/60 bg-white/90 px-7 text-sm font-semibold uppercase tracking-wider text-espresso transition hover:bg-white"
              >
                WhatsApp Admin
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Portfolio Lightbox Modal */}
      <ModalDialog
        open={Boolean(selectedPortfolio)}
        onClose={() => setSelectedPortfolio(null)}
        title={selectedPortfolio ? selectedPortfolio.couple : "Portofolio"}
        subtitle={
          selectedPortfolio
            ? `${selectedPortfolio.venue} • ${selectedPortfolio.dateLabel} • ${selectedPortfolio.guestCount} Tamu`
            : undefined
        }
        maxWidthClass="max-w-3xl"
      >
        {selectedPortfolio && (
          <div className="space-y-5">
            <div className="grid gap-3 sm:grid-cols-3">
              {selectedPortfolio.gallery.map((imgUrl, idx) => (
                <div
                  key={idx}
                  className="relative h-48 overflow-hidden rounded-xl bg-champagne"
                >
                  <Image
                    src={imgUrl}
                    alt={`${selectedPortfolio.couple} foto ${idx + 1}`}
                    fill
                    sizes="(max-width: 768px) 100vw, 250px"
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
            <div>
              <span className="inline-block rounded-full bg-champagne px-3 py-1 text-xs font-semibold uppercase tracking-wider text-gold-dark">
                Tema {selectedPortfolio.theme}
              </span>
              <h2 className="mt-2 font-serif text-2xl font-semibold text-espresso">
                {selectedPortfolio.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-espresso-soft">
                {selectedPortfolio.story}
              </p>
            </div>
            <ul className="space-y-2 rounded-xl bg-ivory p-4 text-sm text-espresso">
              {selectedPortfolio.highlights.map((h) => (
                <li key={h} className="flex items-start gap-2">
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
                <span>Konsultasikan Konsep Serupa</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        )}
      </ModalDialog>
    </>
  );
}
