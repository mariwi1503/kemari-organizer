import type { MetadataRoute } from "next";

const BASE_URL = "https://kemariwedding.id";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticLastMod = "2026-11-28";
  return [
    {
      url: BASE_URL,
      lastModified: staticLastMod,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${BASE_URL}/paket`,
      lastModified: staticLastMod,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/portofolio`,
      lastModified: staticLastMod,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: `${BASE_URL}/vendor`,
      lastModified: staticLastMod,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/kalkulator`,
      lastModified: staticLastMod,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/konsultasi`,
      lastModified: staticLastMod,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/blog`,
      lastModified: staticLastMod,
      changeFrequency: "weekly",
      priority: 0.75,
    },
    {
      url: `${BASE_URL}/blog/panduan-memilih-ballroom-luxury-surabaya`,
      lastModified: staticLastMod,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${BASE_URL}/blog/timeline-persiapan-pernikahan-12-bulan`,
      lastModified: staticLastMod,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${BASE_URL}/blog/etika-seating-chart-dan-manajemen-rsvp-vip`,
      lastModified: staticLastMod,
      changeFrequency: "monthly",
      priority: 0.7,
    },
  ];
}
