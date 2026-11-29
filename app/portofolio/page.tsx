import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { PortofolioView } from "@/components/public/PortofolioView";

export const metadata: Metadata = {
  title: "Portofolio & Galeri Acara Pernikahan Surabaya",
  description:
    "Galeri dokumentasi pernikahan Adat Jawa, Modern Ballroom, dan Outdoor Garden di Hotel Majapahit, The Westin, Shangri-La, dan Pakuwon Surabaya.",
  alternates: { canonical: "/portofolio" },
};

export default function PortofolioPage() {
  return (
    <>
      <Navbar />
      <main className="flex-1">
        <PortofolioView />
      </main>
      <Footer />
    </>
  );
}
