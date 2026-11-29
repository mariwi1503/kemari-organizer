"use client";

import { useMemo } from "react";
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  ClipboardList,
  CreditCard,
  FolderKanban,
  Sparkles,
  TrendingUp,
  Users,
} from "lucide-react";
import {
  getProjectReadiness,
  useKemariDatabase,
  verifyProjectPayment,
} from "@/lib/store";
import { formatDateID, formatIDR } from "@/lib/format";
import type { BookingStatus, PaymentTerm, WeddingProject } from "@/lib/types";

interface AdminOverviewTabProps {
  onNavigate: (tab: "bookings" | "projects" | "finance" | "schedule" | "vendors" | "cms") => void;
  onSelectProject: (projectId: string) => void;
}

export function AdminOverviewTab({
  onNavigate,
  onSelectProject,
}: AdminOverviewTabProps) {
  const { db } = useKemariDatabase();

  const stats = useMemo(() => {
    const totalProjects = db.projects.length;
    const avgReadiness =
      totalProjects > 0
        ? Math.round(
            db.projects.reduce((sum, p) => sum + getProjectReadiness(p), 0) /
              totalProjects
          )
        : 0;

    const bookingCounts: Record<BookingStatus, number> = {
      Baru: 0,
      "Follow-up": 0,
      Dikonfirmasi: 0,
      Dibatalkan: 0,
    };
    db.bookings.forEach((b) => {
      bookingCounts[b.status] = (bookingCounts[b.status] || 0) + 1;
    });
    const activeLeadCount = bookingCounts.Baru + bookingCounts["Follow-up"];
    const conversionRate =
      db.bookings.length > 0
        ? Math.round((bookingCounts.Dikonfirmasi / db.bookings.length) * 100)
        : 0;

    let verifiedIncome = 0;
    let pendingVerificationAmount = 0;
    let unpaidAmount = 0;
    let totalCommission = 0;
    let totalAttendingPax = 0;
    const waitingVerifyList: { project: WeddingProject; payment: PaymentTerm }[] = [];

    db.projects.forEach((p) => {
      p.payments.forEach((pay) => {
        if (pay.status === "Terverifikasi") verifiedIncome += pay.amount;
        else if (pay.status === "Menunggu Verifikasi") {
          pendingVerificationAmount += pay.amount;
          waitingVerifyList.push({ project: p, payment: pay });
        } else {
          unpaidAmount += pay.amount;
        }
      });
      p.lockedVendors.forEach((v) => {
        totalCommission += v.commissionAmount;
      });
      p.guests.forEach((g) => {
        if (g.rsvpStatus === "Hadir") totalAttendingPax += g.pax;
      });
    });

    const totalContractBilling =
      verifiedIncome + pendingVerificationAmount + unpaidAmount;

    const packageBreakdown = db.packages.map((pkg) => {
      const count =
        db.projects.filter((p) => p.packageId === pkg.id).length +
        db.bookings.filter(
          (b) => b.packageId === pkg.id && b.status !== "Dikonfirmasi"
        ).length;
      return { id: pkg.id, name: pkg.name, tier: pkg.tier, count };
    });

    const upcomingEvents = [...db.scheduleEvents]
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(0, 5);

    const themeBreakdown = {
      Adat: db.portfolio.filter((p) => p.theme === "Adat").length,
      Modern: db.portfolio.filter((p) => p.theme === "Modern").length,
      Outdoor: db.portfolio.filter((p) => p.theme === "Outdoor").length,
    };

    return {
      totalProjects,
      avgReadiness,
      bookingCounts,
      activeLeadCount,
      conversionRate,
      verifiedIncome,
      pendingVerificationAmount,
      unpaidAmount,
      totalContractBilling,
      totalCommission,
      totalAttendingPax,
      waitingVerifyList,
      packageBreakdown,
      upcomingEvents,
      themeBreakdown,
    };
  }, [db]);

  return (
    <div className="space-y-6">
      {/* 1. Top KPI Row */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-border-warm bg-white p-5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted">
              Proyek Aktif
            </span>
            <FolderKanban className="h-4 w-4 text-gold-dark" aria-hidden="true" />
          </div>
          <p className="font-serif text-3xl font-bold text-espresso">
            {stats.totalProjects} Pasangan
          </p>
          <p className="text-xs text-espresso-soft">
            Rata-rata kesiapan acara:{" "}
            <strong className="font-mono text-gold-dark">
              {stats.avgReadiness}%
            </strong>
          </p>
        </div>

        <div className="rounded-2xl border border-gold/40 bg-champagne p-5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-gold-dark">
              Booking Perlu Tindak Lanjut
            </span>
            <ClipboardList className="h-4 w-4 text-gold-dark" aria-hidden="true" />
          </div>
          <p className="font-serif text-3xl font-bold text-espresso">
            {stats.activeLeadCount} Pengajuan
          </p>
          <button
            type="button"
            onClick={() => onNavigate("bookings")}
            className="inline-flex items-center gap-1 text-xs font-semibold text-gold-dark hover:underline"
          >
            <span>Konversi {stats.conversionRate}% • Kelola sekarang</span>
            <ArrowRight className="h-3 w-3" aria-hidden="true" />
          </button>
        </div>

        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-emerald-800">
              Pemasukan Terverifikasi
            </span>
            <CreditCard className="h-4 w-4 text-emerald-700" aria-hidden="true" />
          </div>
          <p className="font-mono text-2xl font-bold text-emerald-950">
            {formatIDR(stats.verifiedIncome)}
          </p>
          <p className="text-xs text-emerald-800">
            {stats.waitingVerifyList.length} bukti transfer menunggu verifikasi
          </p>
        </div>

        <div className="rounded-2xl border border-border-warm bg-white p-5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted">
              Komisi &amp; Rekanan Vendor
            </span>
            <TrendingUp className="h-4 w-4 text-gold-dark" aria-hidden="true" />
          </div>
          <p className="font-mono text-2xl font-bold text-espresso">
            {formatIDR(stats.totalCommission)}
          </p>
          <p className="text-xs text-espresso-soft">
            Didukung <strong>{db.vendors.length}</strong> mitra vendor Surabaya
          </p>
        </div>
      </div>

      {/* 2. Middle Analytics & Action Queue */}
      <div className="grid gap-6 xl:grid-cols-12">
        {/* Left: Booking Funnel & Financial Breakdown */}
        <div className="space-y-6 xl:col-span-7">
          {/* Financial Cashflow Breakdown */}
          <section className="rounded-2xl border border-border-warm bg-white p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-serif text-2xl font-semibold text-espresso">
                  Rekapitulasi Arus Keuangan Proyek
                </h2>
                <p className="text-xs text-espresso-soft">
                  Total nilai tagihan kontrak aktif:{" "}
                  <strong className="font-mono text-espresso">
                    {formatIDR(stats.totalContractBilling)}
                  </strong>
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate("finance")}
                className="text-xs font-semibold text-gold-dark hover:underline"
              >
                Detail Keuangan →
              </button>
            </div>

            <div className="space-y-3.5 text-sm">
              {[
                {
                  label: "Pembayaran Terverifikasi",
                  value: stats.verifiedIncome,
                  barClass: "bg-emerald-600",
                },
                {
                  label: "Menunggu Verifikasi Admin",
                  value: stats.pendingVerificationAmount,
                  barClass: "bg-amber-500",
                },
                {
                  label: "Tagihan Belum Jatuh Tempo / Belum Bayar",
                  value: stats.unpaidAmount,
                  barClass: "bg-champagne-deep",
                },
              ].map((row) => {
                const pct =
                  stats.totalContractBilling > 0
                    ? Math.round((row.value / stats.totalContractBilling) * 100)
                    : 0;
                return (
                  <div key={row.label} className="space-y-1.5">
                    <div className="flex justify-between text-xs">
                      <span className="font-medium text-espresso-soft">
                        {row.label}
                      </span>
                      <span className="font-mono font-semibold text-espresso">
                        {formatIDR(row.value)} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-ivory">
                      <div
                        className={`h-full rounded-full ${row.barClass}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Booking Pipeline Breakdown */}
          <section className="rounded-2xl border border-border-warm bg-white p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-2xl font-semibold text-espresso">
                Pipeline Pengajuan Konsultasi &amp; Booking
              </h2>
              <span className="rounded-full bg-champagne px-3 py-1 font-mono text-xs font-semibold text-gold-dark">
                Total: {db.bookings.length}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {(
                [
                  { status: "Baru", color: "border-gold/50 bg-champagne text-gold-dark" },
                  { status: "Follow-up", color: "border-amber-200 bg-amber-50/60 text-amber-900" },
                  { status: "Dikonfirmasi", color: "border-emerald-200 bg-emerald-50/60 text-emerald-800" },
                  { status: "Dibatalkan", color: "border-border-warm bg-ivory text-muted" },
                ] as const
              ).map((item) => (
                <div
                  key={item.status}
                  className={`rounded-2xl border p-4 text-center ${item.color}`}
                >
                  <p className="font-mono text-2xl font-bold">
                    {stats.bookingCounts[item.status]}
                  </p>
                  <p className="mt-1 text-xs font-semibold">{item.status}</p>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Right: Active Client Readiness & Payment Verification Queue */}
        <div className="space-y-6 xl:col-span-5">
          {/* Payment Verification Alert Queue */}
          <section className="rounded-2xl border border-amber-300 bg-amber-50 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-xl font-semibold text-amber-950 flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-amber-700" aria-hidden="true" />
                <span>Antrean Verifikasi Transfer</span>
              </h2>
              <span className="rounded-full bg-white px-2.5 py-0.5 font-mono text-xs font-bold text-amber-900 border border-amber-200">
                {stats.waitingVerifyList.length}
              </span>
            </div>

            {stats.waitingVerifyList.length === 0 ? (
              <p className="text-xs text-amber-900">
                Seluruh bukti transfer yang diunggah klien telah diverifikasi.
              </p>
            ) : (
              <div className="space-y-2.5">
                {stats.waitingVerifyList.map(({ project, payment }) => (
                  <div
                    key={payment.id}
                    className="rounded-xl border border-amber-200 bg-white p-3.5 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2 text-xs">
                      <div>
                        <p className="font-semibold text-espresso">
                          {project.coupleDisplay}
                        </p>
                        <p className="text-muted">
                          {payment.termName} • {formatIDR(payment.amount)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => verifyProjectPayment(project.id, payment.id)}
                        className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-700 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-emerald-800"
                      >
                        <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                        Verifikasi
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Active Projects Readiness */}
          <section className="rounded-2xl border border-border-warm bg-white p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-xl font-semibold text-espresso">
                Kesiapan Proyek Pernikahan
              </h2>
              <button
                type="button"
                onClick={() => onNavigate("projects")}
                className="text-xs font-semibold text-gold-dark hover:underline"
              >
                Semua Proyek →
              </button>
            </div>

            <div className="space-y-3">
              {db.projects.map((p) => {
                const pct = getProjectReadiness(p);
                return (
                  <div
                    key={p.id}
                    className="rounded-xl border border-border-warm bg-ivory/60 p-4 space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-serif text-lg font-semibold text-espresso">
                          {p.coupleDisplay}
                        </p>
                        <p className="text-xs text-muted">
                          {formatDateID(p.receptionDate)} • {p.venueName}
                        </p>
                      </div>
                      <span className="font-mono text-xs font-bold text-gold-dark">
                        {pct}%
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-champagne-deep">
                      <div
                        className="h-full rounded-full bg-gold-dark"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-espresso-soft">
                      <span>PIC: {p.picPlanner}</span>
                      <button
                        type="button"
                        onClick={() => {
                          onSelectProject(p.id);
                          onNavigate("projects");
                        }}
                        className="font-semibold text-gold-dark hover:underline"
                      >
                        Buka Workspace →
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </div>

      {/* 3. Bottom Row: Upcoming Schedule & Package / Portfolio Insights */}
      <div className="grid gap-6 xl:grid-cols-12">
        <section className="rounded-2xl border border-border-warm bg-white p-6 space-y-4 xl:col-span-6">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl font-semibold text-espresso flex items-center gap-2">
              <Calendar className="h-5 w-5 text-gold-dark" aria-hidden="true" />
              <span>Agenda Terdekat</span>
            </h2>
            <button
              type="button"
              onClick={() => onNavigate("schedule")}
              className="text-xs font-semibold text-gold-dark hover:underline"
            >
              Kalender Event →
            </button>
          </div>
          <div className="space-y-2.5">
            {stats.upcomingEvents.map((ev) => (
              <div
                key={ev.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-border-warm bg-ivory/70 px-4 py-3 text-xs"
              >
                <div className="min-w-0">
                  <span className="font-semibold text-gold-dark">{ev.type}</span>
                  <p className="font-semibold text-espresso truncate">{ev.title}</p>
                  <p className="text-muted truncate">{ev.location}</p>
                </div>
                <div className="shrink-0 text-right font-mono">
                  <p className="font-semibold text-espresso">
                    {formatDateID(ev.date)}
                  </p>
                  <p className="text-muted">{ev.time}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-border-warm bg-white p-6 space-y-5 xl:col-span-6">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl font-semibold text-espresso">
              Distribusi Paket &amp; Ringkasan Konten
            </h2>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-champagne px-3 py-1 text-xs font-semibold text-espresso">
              <Users className="h-3.5 w-3.5 text-gold-dark" aria-hidden="true" />
              {stats.totalAttendingPax} Pax RSVP Hadir
            </span>
          </div>

          <div className="space-y-3">
            {stats.packageBreakdown.map((pkg) => {
              const totalActive = stats.packageBreakdown.reduce(
                (s, x) => s + x.count,
                0
              );
              const pct =
                totalActive > 0 ? Math.round((pkg.count / totalActive) * 100) : 0;
              return (
                <div key={pkg.id} className="space-y-1 text-xs">
                  <div className="flex justify-between">
                    <span className="font-medium text-espresso">{pkg.name}</span>
                    <span className="font-mono text-muted">
                      {pkg.count} proyek/minat ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-ivory">
                    <div
                      className="h-full rounded-full bg-gold-dark"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-3 gap-3 border-t border-border-warm pt-4 text-center text-xs">
            <div className="rounded-xl bg-ivory p-3">
              <p className="font-mono text-lg font-bold text-espresso">
                {stats.themeBreakdown.Adat}
              </p>
              <p className="text-muted">Portofolio Adat</p>
            </div>
            <div className="rounded-xl bg-ivory p-3">
              <p className="font-mono text-lg font-bold text-espresso">
                {stats.themeBreakdown.Modern}
              </p>
              <p className="text-muted">Portofolio Modern</p>
            </div>
            <div className="rounded-xl bg-ivory p-3">
              <p className="font-mono text-lg font-bold text-espresso">
                {stats.themeBreakdown.Outdoor}
              </p>
              <p className="text-muted">Portofolio Outdoor</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
