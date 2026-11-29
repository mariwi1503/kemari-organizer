import type { Metadata } from "next";
import { AdminDashboardView } from "@/components/admin/AdminDashboardView";

export const metadata: Metadata = {
  title: "Dashboard Admin & Wedding Planner | Kemari WO",
  description:
    "Panel operasional Admin & Tim Wedding Planner Kemari Wedding Organizer Surabaya.",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return (
    <main className="min-h-screen flex-1 bg-ivory">
      <AdminDashboardView />
    </main>
  );
}
