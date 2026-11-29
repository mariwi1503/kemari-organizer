import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { PaketView } from "@/components/public/PaketView";

export const metadata: Metadata = {
  title: "Paket Wedding Organizer Surabaya & Add-Ons",
  description:
    "Lihat daftar paket pernikahan Kemari Wedding Organizer Surabaya: Day-Only Coordination, Intimate Garden, All-In Luxury, dan Royal Ballroom Signature.",
  alternates: { canonical: "/paket" },
};

export default function PaketPage() {
  return (
    <>
      <Navbar />
      <main className="flex-1">
        <PaketView />
      </main>
      <Footer />
    </>
  );
}
