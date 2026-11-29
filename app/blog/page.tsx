import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { BlogListView } from "@/components/public/BlogView";

export const metadata: Metadata = {
  title: "Jurnal & Tips Persiapan Pernikahan Surabaya",
  description:
    "Panduan memilih ballroom Surabaya, timeline persiapan 12 bulan, dan tips manajemen RSVP tamu VIP oleh Kemari Wedding Organizer.",
  alternates: { canonical: "/blog" },
};

export default function BlogPage() {
  return (
    <>
      <Navbar />
      <main className="flex-1">
        <BlogListView />
      </main>
      <Footer />
    </>
  );
}
