import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { KalkulatorView } from "@/components/public/KalkulatorView";

export const metadata: Metadata = {
  title: "Kalkulator Estimasi Biaya Pernikahan Surabaya",
  description:
    "Simulasi interaktif perkiraan budget pernikahan di Surabaya berdasarkan jumlah tamu, venue ballroom/garden, katering, dekorasi, dan jasa Wedding Organizer.",
  alternates: { canonical: "/kalkulator" },
};

export default function KalkulatorPage() {
  return (
    <>
      <Navbar />
      <main className="flex-1">
        <KalkulatorView />
      </main>
      <Footer />
    </>
  );
}
