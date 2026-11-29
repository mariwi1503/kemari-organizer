import type { Metadata } from "next";
import { ClientDashboardView } from "@/components/client/ClientDashboardView";

export const metadata: Metadata = {
  title: "Dashboard Klien | Kemari Wedding Organizer",
  description:
    "Portal pemantauan proyek pernikahan klien Kemari Wedding Organizer Surabaya.",
  robots: { index: false, follow: false },
};

export default function ClientDashboardPage() {
  return (
    <main className="min-h-screen flex-1 bg-ivory">
      <ClientDashboardView />
    </main>
  );
}
