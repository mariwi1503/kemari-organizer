"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Calendar, Clock, User } from "lucide-react";
import { useKemariDatabase } from "@/lib/store";
import { formatDateID } from "@/lib/format";

export function BlogListView() {
  const { db } = useKemariDatabase();

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold-dark">
          Jurnal Pernikahan Kemari
        </p>
        <h1 className="mt-2 font-serif text-4xl font-semibold text-espresso sm:text-5xl">
          Inspirasi &amp; Panduan Persiapan Pernikahan
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-espresso-soft sm:text-base">
          Artikel pilihan dari tim Wedding Planner kami di Surabaya mengenai
          pemilihan venue, timeline persiapan, hingga etika hospitality tamu VIP.
        </p>
      </div>

      <div className="mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
        {db.blogPosts.map((post) => (
          <article
            key={post.id}
            className="flex flex-col overflow-hidden rounded-2xl border border-border-warm bg-white shadow-xs transition hover:shadow-lg"
          >
            <Link href={`/blog/${post.slug}`} className="flex flex-1 flex-col">
              <div className="relative h-56 w-full bg-champagne">
                <Image
                  src={post.coverImage}
                  alt={post.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover"
                />
                <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-gold-dark">
                  {post.category}
                </span>
              </div>
              <div className="flex flex-1 flex-col p-6">
                <h2 className="font-serif text-2xl font-semibold text-espresso leading-snug">
                  {post.title}
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-espresso-soft">
                  {post.excerpt}
                </p>
                <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-border-warm pt-4 text-xs text-muted">
                  <span>{post.author}</span>
                  <span>
                    {formatDateID(post.publishedAt)} • {post.readTime}
                  </span>
                </div>
              </div>
            </Link>
          </article>
        ))}
      </div>
    </div>
  );
}

export function BlogDetailView({ slug }: { slug: string }) {
  const { db } = useKemariDatabase();
  const post = db.blogPosts.find((p) => p.slug === slug);

  if (!post) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="font-serif text-3xl font-semibold text-espresso">
          Artikel tidak ditemukan
        </h1>
        <Link
          href="/blog"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-gold-dark px-6 py-3 text-xs font-semibold uppercase tracking-wider text-white"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Kembali ke Jurnal
        </Link>
      </div>
    );
  }

  return (
    <article className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
      <Link
        href="/blog"
        className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-gold-dark hover:underline"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Kembali ke Semua Artikel
      </Link>

      <header className="mt-6 space-y-4">
        <span className="inline-block rounded-full bg-champagne px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-gold-dark">
          {post.category}
        </span>
        <h1 className="font-serif text-3xl font-semibold leading-tight text-espresso sm:text-5xl">
          {post.title}
        </h1>
        <div className="flex flex-wrap items-center gap-5 text-xs text-muted">
          <span className="inline-flex items-center gap-1.5">
            <User className="h-3.5 w-3.5 text-gold-dark" aria-hidden="true" />
            {post.author}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-gold-dark" aria-hidden="true" />
            {formatDateID(post.publishedAt)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-gold-dark" aria-hidden="true" />
            {post.readTime}
          </span>
        </div>
      </header>

      <div className="relative mt-8 h-72 w-full overflow-hidden rounded-3xl sm:h-[420px]">
        <Image
          src={post.coverImage}
          alt={post.title}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 900px"
          className="object-cover"
        />
      </div>

      <div className="mt-10 space-y-6 rounded-3xl border border-border-warm bg-white p-7 text-base leading-relaxed text-espresso-soft sm:p-10">
        {post.content.map((para, idx) => (
          <p key={idx}>{para}</p>
        ))}
      </div>

      <div className="mt-10 flex flex-col items-start justify-between gap-4 rounded-2xl border border-gold/40 bg-champagne/50 p-6 sm:flex-row sm:items-center">
        <div>
          <p className="font-serif text-xl font-semibold text-espresso">
            Ingin mendiskusikan rencana pernikahan Anda di Surabaya?
          </p>
          <p className="text-sm text-espresso-soft">
            Tim planner Kemari siap membantu menyusun konsep &amp; anggaran terbaik.
          </p>
        </div>
        <Link
          href="/konsultasi"
          className="inline-flex min-h-11 shrink-0 items-center rounded-full bg-gold-dark px-6 text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-gold-deep"
        >
          Konsultasi Gratis
        </Link>
      </div>
    </article>
  );
}
