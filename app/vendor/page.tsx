import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { VendorView } from "@/components/public/VendorView";

export const metadata: Metadata = {
  title: "Direktori Rekanan Vendor Pernikahan Surabaya",
  description:
    "Daftar vendor rekanan terkurasi Kemari Wedding Organizer di Surabaya: Venue hotel bintang lima, dekorasi, katering, MUA, dokumentasi, dan musik.",
  alternates: { canonical: "/vendor" },
};

export default function VendorPage() {
  return (
    <>
      <Navbar />
      <main className="flex-1">
        <VendorView />
      </main>
      <Footer />
    </>
  );
}
