import type { Metadata } from "next";
import { Suspense } from "react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { KonsultasiView } from "@/components/public/KonsultasiView";

export const metadata: Metadata = {
  title: "Konsultasi & Pengajuan Booking Pernikahan",
  description:
    "Ajukan konsultasi dan cek ketersediaan tanggal pernikahan bersama Kemari Wedding Organizer di Surabaya Barat.",
  alternates: { canonical: "/konsultasi" },
};

export default function KonsultasiPage() {
  return (
    <>
      <Navbar />
      <main className="flex-1">
        <Suspense
          fallback={
            <div className="mx-auto max-w-7xl px-4 py-16 text-center text-sm text-muted">
              Memuat formulir konsultasi...
            </div>
          }
        >
          <KonsultasiView />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}
