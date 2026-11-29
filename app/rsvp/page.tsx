import type { Metadata } from "next";
import { Suspense } from "react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { RsvpView } from "@/components/public/RsvpView";

export const metadata: Metadata = {
  title: "RSVP Online Tamu Undangan",
  description:
    "Konfirmasi kehadiran tamu undangan secara online untuk acara pernikahan bersama Kemari Wedding Organizer Surabaya.",
};

export default function RsvpPage() {
  return (
    <>
      <Navbar />
      <main className="flex-1">
        <Suspense
          fallback={
            <div className="mx-auto max-w-2xl px-4 py-16 text-center text-sm text-muted">
              Memuat undangan RSVP...
            </div>
          }
        >
          <RsvpView />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}
