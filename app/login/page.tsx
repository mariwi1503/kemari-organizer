import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { LoginView } from "@/components/auth/LoginView";

export const metadata: Metadata = {
  title: "Login Klien & Portal Admin",
  description:
    "Masuk ke Dashboard Pemantauan Pernikahan Kemari Wedding Organizer menggunakan Nomor Invoice dan PIN 6 digit.",
  alternates: { canonical: "/login" },
};

export default function LoginPage() {
  return (
    <>
      <Navbar />
      <main className="flex-1">
        <LoginView />
      </main>
      <Footer />
    </>
  );
}
