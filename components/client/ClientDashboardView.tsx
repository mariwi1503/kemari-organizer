"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  Building2,
  CalendarHeart,
  CheckCircle2,
  Clock,
  CreditCard,
  Download,
  ExternalLink,
  FileText,
  KeyRound,
  LayoutDashboard,
  ListChecks,
  LogOut,
  MapPin,
  Menu,
  Palette,
  Plus,
  Receipt,
  Settings,
  ShieldCheck,
  Upload,
  UserCheck,
  Users,
  Wallet,
  X,
} from "lucide-react";
import { LogoMark } from "@/components/LogoMark";
import {
  changeClientPin,
  clearClientSession,
  getProjectReadiness,
  mutateProject,
  useClientSession,
  useKemariDatabase,
} from "@/lib/store";
import { verifyPin } from "@/lib/crypto";
import {
  buildWhatsAppLink,
  formatDateID,
  formatIDR,
} from "@/lib/format";
import { ModalDialog } from "@/components/ModalDialog";
import { PrintableInvoiceModal } from "@/components/PrintableInvoiceModal";
import { ClientGuestSeatingTab } from "./ClientGuestSeatingTab";
import { ClientMoodboardChatTab } from "./ClientMoodboardChatTab";
import type {
  PaymentTerm,
  ProjectDocument,
  TaskPIC,
} from "@/lib/types";

type ClientTab =
  | "overview"
  | "timeline"
  | "budget"
  | "guests"
  | "vendors"
  | "moodboard"
  | "settings";

export function ClientDashboardView() {
  const router = useRouter();
  const { db, hydrated } = useKemariDatabase();
  const clientSession = useClientSession();
  const projectId = clientSession?.projectId || null;
  const [activeTab, setActiveTab] = useState<ClientTab>("overview");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [nowTs, setNowTs] = useState<number>(0);

  // Checklist Filter & Add
  const [picFilter, setPicFilter] = useState<"Semua" | TaskPIC>("Semua");
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskDeadline, setNewTaskDeadline] = useState("2027-01-15");

  // Payment Upload & Invoice Modals
  const [uploadTerm, setUploadTerm] = useState<PaymentTerm | null>(null);
  const [proofFileName, setProofFileName] = useState("");
  const [proofDataUrl, setProofDataUrl] = useState("");
  const [invoiceModalOpen, setInvoiceModalOpen] = useState(false);
  const [selectedReceiptTerm, setSelectedReceiptTerm] =
    useState<PaymentTerm | null>(null);

  // Document Preview Modal
  const [previewDoc, setPreviewDoc] = useState<ProjectDocument | null>(null);

  // Change PIN State
  const [currentPin, setCurrentPin] = useState("");
  const [newPin, setNewPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [pinMessage, setPinMessage] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  useEffect(() => {
    const tick = () => setNowTs(Date.now());
    const initTimer = setTimeout(tick, 0);
    const timer = setInterval(tick, 1000);
    return () => {
      clearTimeout(initTimer);
      clearInterval(timer);
    };
  }, []);

  const project = useMemo(
    () => db.projects.find((p) => p.id === projectId) || null,
    [db.projects, projectId]
  );

  const countdown = useMemo(() => {
    if (!project || nowTs === 0) {
      return { days: 0, hours: 0, minutes: 0, seconds: 0 };
    }
    const target = new Date(`${project.receptionDate}T08:00:00`).getTime();
    const diff = Math.max(0, target - nowTs);
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);
    return { days, hours, minutes, seconds };
  }, [project, nowTs]);

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-20 text-center text-sm text-muted">
        Memuat Dashboard Klien Kemari...
      </div>
    );
  }

  if (!project) {
    return (
      <div className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center px-4 py-20 text-center space-y-5">
        <LogoMark size="md" />
        <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full bg-champagne text-gold-dark">
          <KeyRound className="h-7 w-7" aria-hidden="true" />
        </div>
        <h1 className="font-serif text-3xl font-semibold text-espresso">
          Sesi Portal Klien Diperlukan
        </h1>
        <p className="text-sm text-espresso-soft">
          Silakan masuk menggunakan Nomor Invoice dan PIN 6 digit untuk
          mengakses Dashboard Pemantauan Pernikahan Anda.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/login"
            className="inline-flex min-h-11 items-center rounded-full bg-gold-dark px-6 text-xs font-semibold uppercase tracking-wider text-white hover:bg-gold-deep"
          >
            Masuk ke Portal Klien
          </Link>
          <Link
            href="/"
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border-warm bg-white px-5 text-xs font-semibold text-espresso-soft hover:border-gold"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Beranda Publik
          </Link>
        </div>
      </div>
    );
  }

  const readiness = getProjectReadiness(project);
  const totalBudgetTarget = project.budgets.reduce(
    (s, b) => s + b.targetAmount,
    0
  );
  const totalBudgetRealized = project.budgets.reduce(
    (s, b) => s + b.realizedAmount,
    0
  );
  const totalPaidVerified = project.payments
    .filter((p) => p.status === "Terverifikasi")
    .reduce((s, p) => s + p.amount, 0);
  const totalInvoice = project.payments.reduce((s, p) => s + p.amount, 0);

  const upcomingDeadlines = project.tasks.filter((t) => {
    if (t.completed) return false;
    const diffDays =
      (new Date(`${t.deadline}T00:00:00`).getTime() - nowTs) /
      (1000 * 60 * 60 * 24);
    return diffDays <= 21;
  });

  const handleLogout = () => {
    clearClientSession();
    router.push("/login");
  };

  const toggleTask = (taskId: string) => {
    mutateProject(project.id, (p) => ({
      ...p,
      tasks: p.tasks.map((t) =>
        t.id === taskId ? { ...t, completed: !t.completed } : t
      ),
    }));
  };

  const handleAddTask = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    mutateProject(project.id, (p) => ({
      ...p,
      tasks: [
        {
          id: `tsk-${Date.now().toString(36)}`,
          title: newTaskTitle.trim(),
          pic: "Klien",
          deadline: newTaskDeadline,
          completed: false,
          phase: "Persiapan Klien",
        },
        ...p.tasks,
      ],
    }));
    setNewTaskTitle("");
  };

  const handleProofFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setProofFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      setProofDataUrl(String(reader.result || ""));
    };
    reader.readAsDataURL(file);
  };

  const handleSubmitProof = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!uploadTerm) return;
    const todayIso = new Date().toISOString().slice(0, 10);
    mutateProject(project.id, (p) => ({
      ...p,
      payments: p.payments.map((pay) =>
        pay.id === uploadTerm.id
          ? {
              ...pay,
              status: "Menunggu Verifikasi",
              proofFileName: proofFileName || "bukti-transfer-klien.jpg",
              proofImageUrl: proofDataUrl || undefined,
              uploadedAt: todayIso,
            }
          : pay
      ),
    }));
    setUploadTerm(null);
    setProofFileName("");
    setProofDataUrl("");
  };

  const handlePinChange = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setPinMessage(null);

    const validOld = await verifyPin(currentPin.trim(), project.pinHash);
    if (!validOld) {
      setPinMessage({ type: "err", text: "PIN lama tidak sesuai." });
      return;
    }
    if (!/^\d{6}$/.test(newPin.trim())) {
      setPinMessage({
        type: "err",
        text: "PIN baru harus terdiri dari tepat 6 digit angka.",
      });
      return;
    }
    if (newPin.trim() !== confirmPin.trim()) {
      setPinMessage({
        type: "err",
        text: "Konfirmasi PIN baru tidak cocok.",
      });
      return;
    }

    await changeClientPin(project.id, newPin.trim());
    setCurrentPin("");
    setNewPin("");
    setConfirmPin("");
    setPinMessage({
      type: "ok",
      text: "PIN akses berhasil diperbarui dan di-hash dengan SHA-256.",
    });
  };

  const NAV_ITEMS: {
    id: ClientTab;
    label: string;
    subtitle: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    {
      id: "overview",
      label: "Ringkasan Acara",
      subtitle: "Hitung mundur Hari-H, kesiapan acara, dan ringkasan proyek Anda.",
      icon: LayoutDashboard,
    },
    {
      id: "timeline",
      label: "Timeline & Checklist",
      subtitle: "Pantau tahapan persiapan serta selesaikan tugas bersama Tim WO & vendor.",
      icon: ListChecks,
    },
    {
      id: "budget",
      label: "Anggaran & Billing",
      subtitle: "Realisasi budget per kategori, unggah bukti transfer, dan unduh kwitansi PDF.",
      icon: Wallet,
    },
    {
      id: "guests",
      label: "Tamu, RSVP & Seating",
      subtitle: "Kelola daftar tamu, impor CSV, tautan RSVP online, dan denah meja VIP.",
      icon: Users,
    },
    {
      id: "vendors",
      label: "Vendor & Dokumen",
      subtitle: "Daftar vendor terkunci, repositori kontrak, dan rundown acara final.",
      icon: Building2,
    },
    {
      id: "moodboard",
      label: "Moodboard & Diskusi",
      subtitle: "Kurasi referensi visual bersama planner dan ruang diskusi terpusat.",
      icon: Palette,
    },
    {
      id: "settings",
      label: "Pengaturan PIN",
      subtitle: "Kelola keamanan akses portal dan perbarui PIN 6 digit pasangan.",
      icon: Settings,
    },
  ];

  const activeNav =
    NAV_ITEMS.find((item) => item.id === activeTab) || NAV_ITEMS[0];
  const coupleInitials = `${project.groomName.trim().charAt(0) || "K"}${
    project.brideName.trim().charAt(0) || "W"
  }`.toUpperCase();

  const sidebarNavContent = (
    <div className="flex h-full flex-col justify-between">
      <div className="space-y-4">
        {/* Mobile Drawer Header */}
        <div className="flex items-center justify-between border-b border-border-warm px-5 py-4 lg:hidden">
          <LogoMark size="sm" />
          <button
            type="button"
            onClick={() => setMobileNavOpen(false)}
            aria-label="Tutup menu samping"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border-warm text-espresso-soft"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Vertical Sidebar Navigation */}
        <nav aria-label="Navigasi Portal Klien" className="px-3 pt-4 space-y-1">
          {NAV_ITEMS.map((item) => {
            const selected = activeTab === item.id;
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={selected ? "page" : undefined}
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileNavOpen(false);
                }}
                className={`flex min-h-11 w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm transition ${
                  selected
                    ? "border-l-4 border-gold-dark bg-champagne font-semibold text-gold-dark"
                    : "text-espresso-soft hover:bg-ivory hover:text-espresso"
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    selected ? "text-gold-dark" : "text-muted"
                  }`}
                  aria-hidden="true"
                />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Sidebar Actions */}
      <div className="border-t border-border-warm p-4 space-y-2">
        <a
          href={buildWhatsAppLink(
            project.picPlannerPhone,
            `Halo Kak ${project.picPlanner}, kami ${project.coupleDisplay} (${project.invoiceNumber}) ingin berdiskusi mengenai persiapan acara.`
          )}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-10 w-full items-center justify-center gap-2 rounded-full bg-gold-dark px-4 text-xs font-semibold uppercase tracking-wider text-white hover:bg-gold-deep"
        >
          <span>Chat Planner</span>
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
        <div className="grid grid-cols-2 gap-2">
          <Link
            href="/"
            className="inline-flex min-h-9 items-center justify-center gap-1 rounded-full border border-border-warm bg-ivory px-3 text-[11px] font-medium text-espresso-soft hover:border-gold"
          >
            <ArrowLeft className="h-3 w-3" aria-hidden="true" />
            <span>Beranda</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex min-h-9 items-center justify-center gap-1 rounded-full border border-border-warm bg-white px-3 text-[11px] font-semibold text-espresso hover:border-crimson-lux hover:text-crimson-lux"
          >
            <LogOut className="h-3 w-3" aria-hidden="true" />
            <span>Keluar</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col">
      {/* Portal Header matching public landing page height & frosted style, without navbar */}
      <header className="sticky top-0 z-40 border-b border-border-warm/80 bg-ivory/92 backdrop-blur-md no-print">
        <div className="flex h-20 items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 flex-1 items-center gap-3 sm:gap-5">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Buka menu portal klien"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border-warm bg-white text-espresso lg:hidden"
            >
              <Menu className="h-4 w-4 text-gold-dark" aria-hidden="true" />
            </button>
            <Link
              href="/"
              className="shrink-0 focus-visible:outline-gold-dark lg:w-60"
            >
              <LogoMark size="sm" />
            </Link>

            <div className="hidden h-8 w-px shrink-0 bg-border-warm md:block" aria-hidden="true" />

            <div className="hidden min-w-0 md:block">
              <h1 className="font-serif text-2xl font-semibold text-espresso leading-tight truncate">
                {activeNav.label}
              </h1>
              <p className="hidden lg:block text-xs text-espresso-soft truncate">
                {activeNav.subtitle}
              </p>
            </div>
          </div>

          {/* Logged-in Client Avatar & Identity Info */}
          <div className="flex shrink-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setActiveTab("settings")}
              aria-label={`Pengaturan akun ${project.coupleDisplay}`}
              className="flex items-center gap-3 rounded-full border border-border-warm bg-white p-1.5 text-left transition hover:border-gold sm:py-1.5 sm:pl-1.5 sm:pr-4"
              title="Pengaturan Akun & PIN Klien"
            >
              <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-gold/50 bg-champagne font-serif text-sm font-bold text-gold-dark">
                <span>{coupleInitials}</span>
                <span
                  className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-600"
                  aria-hidden="true"
                />
              </div>
              <div className="hidden sm:block leading-tight">
                <p className="font-serif text-sm font-semibold text-espresso">
                  {project.coupleDisplay}
                </p>
                <p className="font-mono text-[10px] text-muted">
                  {project.invoiceNumber} • {readiness}% Siap
                </p>
              </div>
            </button>
          </div>
        </div>
      </header>

      <div className="flex flex-1">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block lg:w-72 lg:shrink-0 border-r border-border-warm bg-white no-print">
          <div className="sticky top-20 h-[calc(100vh-5rem)] overflow-y-auto">
            {sidebarNavContent}
          </div>
        </aside>

        {/* Mobile Drawer Backdrop & Sidebar */}
        {mobileNavOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden no-print">
            <div
              className="fixed inset-0 bg-[#1c1815]/40 backdrop-blur-xs"
              onClick={() => setMobileNavOpen(false)}
              aria-hidden="true"
            />
            <aside className="relative z-10 w-72 max-w-[85vw] bg-white shadow-2xl overflow-y-auto">
              {sidebarNavContent}
            </aside>
          </div>
        )}

        {/* Main Content Area */}
        <div className="flex-1 min-w-0">
          <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 space-y-6">
            {/* Compact Mobile Section Title */}
            <div className="border-b border-border-warm pb-3 md:hidden">
              <p className="font-serif text-2xl font-semibold text-espresso">
                {activeNav.label}
              </p>
              <p className="mt-0.5 text-xs text-espresso-soft">
                {activeNav.subtitle}
              </p>
            </div>
          {/* Tab Panels */}
          {activeTab === "overview" && (
            <div className="space-y-6">
              {/* Overview Welcome & Readiness Card */}
              <section className="rounded-3xl border border-gold/50 bg-gradient-to-r from-champagne via-ivory to-champagne-deep p-6 text-espresso shadow-xs sm:p-7">
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <div className="space-y-1.5">
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-dark">
                      Proyek Pernikahan Aktif • {project.invoiceNumber}
                    </p>
                    <h2 className="font-serif text-3xl font-semibold text-espresso">
                      {project.coupleDisplay}
                    </h2>
                    <p className="flex flex-wrap items-center gap-4 text-xs text-espresso-soft sm:text-sm">
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-4 w-4 text-gold-dark" aria-hidden="true" />
                        {project.venueName}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <UserCheck className="h-4 w-4 text-gold-dark" aria-hidden="true" />
                        PIC Planner: {project.picPlanner}
                      </span>
                    </p>
                  </div>
                </div>

                {/* Overall Readiness Bar */}
                <div className="mt-5 border-t border-border-warm pt-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="uppercase tracking-wider text-espresso-soft">
                      Persentase Kesiapan Pernikahan Keseluruhan
                    </span>
                    <span className="font-mono text-sm font-bold text-gold-dark">
                      {readiness}%
                    </span>
                  </div>
                  <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-white">
                    <div
                      className="h-full rounded-full bg-gold-dark transition-all duration-500"
                      style={{ width: `${readiness}%` }}
                    />
                  </div>
                </div>
              </section>
          {/* Countdown Grid */}
          <div className="rounded-3xl border border-gold/40 bg-white p-6 sm:p-8">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-dark">
                  Hitung Mundur Menuju Hari-H
                </p>
                <h2 className="mt-1 font-serif text-3xl font-semibold text-espresso">
                  {formatDateID(project.receptionDate)}
                </h2>
                <p className="mt-1 text-sm text-espresso-soft">
                  Akad / Pemberkatan: {formatDateID(project.akadDate)} ({project.akadTime}) •{" "}
                  Resepsi: {project.receptionTime}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-2.5 text-center sm:grid-cols-4 sm:gap-3">
                {[
                  { label: "Hari", val: countdown.days },
                  { label: "Jam", val: countdown.hours },
                  { label: "Menit", val: countdown.minutes },
                  { label: "Detik", val: countdown.seconds },
                ].map((unit) => (
                  <div
                    key={unit.label}
                    className="min-w-0 rounded-2xl border border-border-warm bg-ivory px-2.5 py-3 sm:min-w-16 sm:px-3"
                  >
                    <p className="font-mono text-2xl font-bold text-espresso sm:text-3xl">
                      {String(unit.val).padStart(2, "0")}
                    </p>
                    <p className="text-[11px] uppercase tracking-wider text-muted">
                      {unit.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Summary Cards */}
          <div className="grid gap-5 md:grid-cols-3">
            <div className="rounded-2xl border border-border-warm bg-white p-6 space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                Paket Terpilih
              </p>
              <p className="font-serif text-2xl font-semibold text-espresso">
                {project.packageName}
              </p>
              <p className="font-mono text-sm font-semibold text-gold-dark">
                {formatIDR(project.packagePrice)}
              </p>
            </div>
            <div className="rounded-2xl border border-border-warm bg-white p-6 space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                Status Pembayaran Paket
              </p>
              <p className="font-serif text-2xl font-semibold text-espresso">
                {formatIDR(totalPaidVerified)}
              </p>
              <p className="text-xs text-espresso-soft">
                Terverifikasi dari total tagihan {formatIDR(totalInvoice)}
              </p>
            </div>
            <div className="rounded-2xl border border-border-warm bg-white p-6 space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                Tamu Hadir &amp; Vendor Terkunci
              </p>
              <p className="font-serif text-2xl font-semibold text-espresso">
                {project.guests
                  .filter((g) => g.rsvpStatus === "Hadir")
                  .reduce((s, g) => s + g.pax, 0)}{" "}
                Pax RSVP
              </p>
              <p className="text-xs text-espresso-soft">
                {project.lockedVendors.length} vendor inti telah terkunci
              </p>
            </div>
          </div>

          {/* Upcoming Deadline Warning */}
          {upcomingDeadlines.length > 0 && (
            <div className="rounded-2xl border border-amber-300 bg-amber-50/70 p-5">
              <div className="flex items-center gap-2 text-sm font-semibold text-amber-950">
                <AlertTriangle className="h-4 w-4 text-amber-700" aria-hidden="true" />
                <span>Perhatian Tenggat Waktu Mendekati Jatuh Tempo</span>
              </div>
              <ul className="mt-3 space-y-1.5 text-sm text-amber-900">
                {upcomingDeadlines.map((t) => (
                  <li key={t.id} className="flex flex-wrap justify-between gap-2">
                    <span>
                      • {t.title} <strong>({t.pic})</strong>
                    </span>
                    <span className="font-mono text-xs">
                      Batas: {formatDateID(t.deadline)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {activeTab === "timeline" && (
        <div className="grid gap-8 xl:grid-cols-12">
          {/* Timeline Milestones */}
          <div className="space-y-4 xl:col-span-5">
            <h2 className="font-serif text-2xl font-semibold text-espresso">
              Linimasa Persiapan
            </h2>
            <div className="space-y-3">
              {project.milestones.map((ms) => (
                <div
                  key={ms.id}
                  className="rounded-2xl border border-border-warm bg-white p-5 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-champagne px-3 py-0.5 text-xs font-semibold text-gold-dark">
                      {ms.phase}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        ms.status === "Selesai"
                          ? "bg-emerald-100 text-emerald-800"
                          : ms.status === "Sedang Berjalan"
                          ? "bg-amber-100 text-amber-900"
                          : "bg-ivory text-muted border border-border-warm"
                      }`}
                    >
                      {ms.status}
                    </span>
                  </div>
                  <h3 className="font-serif text-xl font-semibold text-espresso">
                    {ms.title}
                  </h3>
                  <p className="text-xs text-espresso-soft">{ms.description}</p>
                  <p className="text-[11px] text-muted">
                    Target: {formatDateID(ms.targetDate)}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Interactive Checklist */}
          <div className="space-y-5 xl:col-span-7">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="font-serif text-2xl font-semibold text-espresso">
                Checklist Tugas Interaktif
              </h2>
              <div className="flex flex-wrap gap-1.5">
                {(["Semua", "Tim WO", "Klien", "Vendor"] as const).map((pic) => (
                  <button
                    key={pic}
                    type="button"
                    onClick={() => setPicFilter(pic)}
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                      picFilter === pic
                        ? "bg-gold-dark text-white"
                        : "border border-border-warm bg-white text-espresso-soft"
                    }`}
                  >
                    {pic}
                  </button>
                ))}
              </div>
            </div>

            <form
              onSubmit={handleAddTask}
              className="flex flex-col gap-2.5 rounded-2xl border border-border-warm bg-white p-4 sm:flex-row"
            >
              <input
                type="text"
                required
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                placeholder="Tambah tugas baru untuk Klien..."
                aria-label="Judul tugas baru"
                className="min-h-10 flex-1 rounded-xl border border-border-warm bg-ivory px-3 text-sm"
              />
              <input
                type="date"
                value={newTaskDeadline}
                onChange={(e) => setNewTaskDeadline(e.target.value)}
                aria-label="Tenggat waktu tugas"
                className="min-h-10 rounded-xl border border-border-warm bg-ivory px-3 text-sm"
              />
              <button
                type="submit"
                className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl bg-gold-dark px-4 text-xs font-semibold text-white hover:bg-gold-deep"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Tambah
              </button>
            </form>

            <div className="space-y-2.5">
              {project.tasks
                .filter((t) => picFilter === "Semua" || t.pic === picFilter)
                .map((task) => {
                  const daysLeft = Math.ceil(
                    (new Date(`${task.deadline}T00:00:00`).getTime() - nowTs) /
                      (1000 * 60 * 60 * 24)
                  );
                  const nearDeadline = !task.completed && daysLeft <= 14;
                  return (
                    <label
                      key={task.id}
                      className={`flex cursor-pointer items-start gap-3.5 rounded-2xl border p-4 transition ${
                        task.completed
                          ? "border-border-warm bg-ivory/70 opacity-80"
                          : nearDeadline
                          ? "border-amber-300 bg-amber-50/40"
                          : "border-border-warm bg-white"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={task.completed}
                        onChange={() => toggleTask(task.id)}
                        className="mt-1 h-5 w-5 accent-gold-dark"
                      />
                      <div className="flex-1 min-w-0">
                        <p
                          className={`text-sm font-medium ${
                            task.completed
                              ? "line-through text-muted"
                              : "text-espresso"
                          }`}
                        >
                          {task.title}
                        </p>
                        <div className="mt-1.5 flex flex-wrap items-center gap-2.5 text-xs">
                          <span className="rounded bg-champagne px-2 py-0.5 font-semibold text-gold-dark">
                            PIC: {task.pic}
                          </span>
                          <span className="inline-flex items-center gap-1 text-muted">
                            <Clock className="h-3 w-3" aria-hidden="true" />
                            {formatDateID(task.deadline)}
                          </span>
                          {nearDeadline && (
                            <span className="font-semibold text-amber-800">
                              • Mendekati Tenggat!
                            </span>
                          )}
                        </div>
                      </div>
                    </label>
                  );
                })}
            </div>
          </div>
        </div>
      )}

      {activeTab === "budget" && (
        <div className="space-y-8">
          {/* Budget Tracker */}
          <section className="rounded-2xl border border-border-warm bg-white p-6 space-y-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="font-serif text-2xl font-semibold text-espresso">
                  Budget Tracker — Target vs Realisasi
                </h2>
                <p className="text-sm text-espresso-soft">
                  Perbandingan anggaran rencana terhadap realisasi kontrak
                  seluruh kategori vendor.
                </p>
              </div>
              <div className="flex gap-5 text-sm">
                <div>
                  <span className="block text-xs text-muted">Total Target</span>
                  <strong className="font-mono text-espresso">
                    {formatIDR(totalBudgetTarget)}
                  </strong>
                </div>
                <div>
                  <span className="block text-xs text-muted">Total Realisasi</span>
                  <strong className="font-mono text-gold-dark">
                    {formatIDR(totalBudgetRealized)}
                  </strong>
                </div>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {project.budgets.map((b) => {
                const pct =
                  b.targetAmount > 0
                    ? Math.min(100, Math.round((b.realizedAmount / b.targetAmount) * 100))
                    : 0;
                return (
                  <div
                    key={b.id}
                    className="rounded-xl border border-border-warm bg-ivory/60 p-4 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-gold-dark">
                          {b.category}
                        </span>
                        <h3 className="font-semibold text-sm text-espresso">
                          {b.itemName}
                        </h3>
                      </div>
                      <span className="font-mono text-xs font-semibold text-espresso">
                        {pct}%
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-champagne-deep">
                      <div
                        className="h-full rounded-full bg-gold-dark"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-xs text-espresso-soft">
                      <span>Target: {formatIDR(b.targetAmount)}</span>
                      <span className="font-semibold text-espresso">
                        Realisasi: {formatIDR(b.realizedAmount)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Payment Terms & Upload Proof */}
          <section className="rounded-2xl border border-border-warm bg-white p-6 space-y-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-serif text-2xl font-semibold text-espresso">
                  Riwayat Termin Pembayaran &amp; Invoice
                </h2>
                <p className="text-sm text-espresso-soft">
                  Unggah bukti transfer untuk diverifikasi Admin Kemari dan
                  unduh kwitansi resmi PDF.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelectedReceiptTerm(null);
                  setInvoiceModalOpen(true);
                }}
                className="inline-flex min-h-10 items-center gap-2 rounded-full bg-gold-dark px-5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-gold-deep"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                Unduh Invoice PDF
              </button>
            </div>

            <div className="space-y-3">
              {project.payments.map((pay) => (
                <div
                  key={pay.id}
                  className="flex flex-col gap-4 rounded-2xl border border-border-warm bg-ivory/60 p-5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-serif text-xl font-semibold text-espresso">
                        {pay.termName}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          pay.status === "Terverifikasi"
                            ? "bg-emerald-100 text-emerald-800"
                            : pay.status === "Menunggu Verifikasi"
                            ? "bg-amber-100 text-amber-900"
                            : "bg-white text-muted border border-border-warm"
                        }`}
                      >
                        {pay.status}
                      </span>
                    </div>
                    <p className="text-sm text-espresso-soft">{pay.description}</p>
                    <p className="text-xs text-muted">
                      Jatuh tempo: {formatDateID(pay.dueDate)}
                      {pay.proofFileName ? ` • Bukti: ${pay.proofFileName}` : ""}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-mono text-lg font-bold text-espresso">
                      {formatIDR(pay.amount)}
                    </span>
                    {pay.status === "Terverifikasi" ? (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedReceiptTerm(pay);
                          setInvoiceModalOpen(true);
                        }}
                        className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-emerald-700 bg-white px-4 text-xs font-semibold text-emerald-800 hover:bg-emerald-50"
                      >
                        <Receipt className="h-3.5 w-3.5" aria-hidden="true" />
                        Kwitansi PDF
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setUploadTerm(pay)}
                        className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-champagne px-4 text-xs font-semibold text-espresso hover:bg-gold-light/60"
                      >
                        <Upload className="h-3.5 w-3.5 text-gold-dark" aria-hidden="true" />
                        {pay.status === "Menunggu Verifikasi"
                          ? "Perbarui Bukti"
                          : "Unggah Bukti Transfer"}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {activeTab === "guests" && <ClientGuestSeatingTab project={project} />}

      {activeTab === "vendors" && (
        <div className="space-y-8">
          {/* Locked Vendors */}
          <section className="space-y-4">
            <h2 className="font-serif text-2xl font-semibold text-espresso">
              Vendor Terpilih &amp; Catatan Technical Meeting
            </h2>
            {project.lockedVendors.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border-warm bg-white p-8 text-center text-sm text-muted">
                Tim Kemari sedang mengkurasi dan mengunci vendor inti untuk acara Anda. Daftar vendor kontrak dan jadwal Technical Meeting akan segera tampil di sini.
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {project.lockedVendors.map((v) => (
                  <div
                    key={v.id}
                    className="rounded-2xl border border-border-warm bg-white p-5 space-y-2.5 shadow-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-gold-dark">
                          {v.category}
                        </span>
                        <h3 className="font-serif text-xl font-semibold text-espresso">
                          {v.name}
                        </h3>
                      </div>
                      <span
                        className={`rounded-full px-3 py-0.5 text-xs font-semibold ${
                          v.dpStatus === "Lunas"
                            ? "bg-emerald-100 text-emerald-800"
                            : v.dpStatus === "DP Terbayar"
                            ? "bg-champagne text-gold-dark"
                            : "bg-red-50 text-crimson-lux"
                        }`}
                      >
                        {v.dpStatus}
                      </span>
                    </div>
                    <p className="text-xs text-espresso-soft">
                      PIC: <strong>{v.picName}</strong> ({v.phone})
                    </p>
                    <p className="rounded-xl bg-ivory p-3 text-xs text-espresso-soft">
                      Catatan TM: {v.techMeetingNotes}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Document Repository & Rundown */}
          <section className="space-y-4">
            <h2 className="font-serif text-2xl font-semibold text-espresso">
              Repositori Dokumen &amp; Master Rundown
            </h2>
            <div className="grid gap-4 md:grid-cols-2">
              {project.documents.map((doc) => (
                <div
                  key={doc.id}
                  className="flex flex-col justify-between rounded-2xl border border-border-warm bg-white p-5 space-y-4"
                >
                  <div>
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-gold-dark">
                      <FileText className="h-4 w-4" aria-hidden="true" />
                      <span>{doc.type}</span>
                    </div>
                    <h3 className="mt-1.5 font-serif text-xl font-semibold text-espresso">
                      {doc.title}
                    </h3>
                    <p className="mt-1 text-sm text-espresso-soft">{doc.summary}</p>
                  </div>
                  <div className="flex items-center justify-between border-t border-border-warm pt-3">
                    <span className="text-xs text-muted">
                      Diperbarui: {formatDateID(doc.updatedAt)}
                    </span>
                    <button
                      type="button"
                      onClick={() => setPreviewDoc(doc)}
                      className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-champagne px-4 text-xs font-semibold text-espresso hover:bg-gold-light/60"
                    >
                      Pratinjau &amp; Unduh
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Live Rundown Table */}
            <div className="rounded-2xl border border-border-warm bg-white p-6 space-y-4">
              <div className="flex items-center gap-2">
                <CalendarHeart className="h-5 w-5 text-gold-dark" aria-hidden="true" />
                <h3 className="font-serif text-xl font-semibold text-espresso">
                  Susunan Rundown Hari-H (Tersinkronisasi dengan Tim WO)
                </h3>
              </div>
              <div className="table-wrapper" tabIndex={0} role="region" aria-label="Rundown Acara">
                <table className="responsive-data-table stack-mobile text-left text-sm">
                  <thead>
                    <tr className="border-b border-border-warm bg-ivory text-xs uppercase tracking-wider text-muted">
                      <th className="px-3 py-2.5">Waktu</th>
                      <th className="px-3 py-2.5">Sesi</th>
                      <th className="px-3 py-2.5">Aktivitas</th>
                      <th className="px-3 py-2.5">Lokasi</th>
                      <th className="px-3 py-2.5">PIC</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-warm/60">
                    {project.rundown.map((slot) => (
                      <tr key={slot.id}>
                        <td data-label="Waktu" className="px-3 py-3 font-mono text-xs font-semibold">
                          {slot.timeRange}
                        </td>
                        <td data-label="Sesi" className="px-3 py-3 text-xs font-medium text-gold-dark">
                          {slot.session}
                        </td>
                        <td data-label="Aktivitas" className="px-3 py-3 font-medium text-espresso">
                          <div>{slot.activity}</div>
                          {slot.notes && (
                            <div className="text-xs text-muted">{slot.notes}</div>
                          )}
                        </td>
                        <td data-label="Lokasi" className="px-3 py-3 text-xs text-espresso-soft">
                          {slot.location}
                        </td>
                        <td data-label="PIC" className="px-3 py-3 text-xs text-espresso-soft">
                          {slot.pic}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        </div>
      )}

      {activeTab === "moodboard" && <ClientMoodboardChatTab project={project} />}

      {activeTab === "settings" && (
        <div className="grid gap-6 xl:grid-cols-12">
          <div className="rounded-3xl border border-border-warm bg-white p-6 sm:p-8 space-y-5 xl:col-span-7">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="h-6 w-6 text-gold-dark" aria-hidden="true" />
              <h2 className="font-serif text-2xl font-semibold text-espresso">
                Ubah PIN Akses (6 Digit)
              </h2>
            </div>
            <p className="text-sm text-espresso-soft">
              PIN terakhir diperbarui pada{" "}
              <strong>{formatDateID(project.pinLastUpdated)}</strong>. Demi
              keamanan akun pasangan, gunakan kombinasi 6 digit angka yang mudah
              Anda ingat.
            </p>

            {pinMessage && (
              <div
                role="status"
                className={`rounded-xl border px-4 py-3 text-sm ${
                  pinMessage.type === "ok"
                    ? "border-emerald-300 bg-emerald-50 text-emerald-900"
                    : "border-red-300 bg-red-50 text-red-900"
                }`}
              >
                {pinMessage.text}
              </div>
            )}

            <form onSubmit={handlePinChange} className="space-y-4">
              <div>
                <label htmlFor="cur-pin" className="block text-sm font-medium text-espresso">
                  PIN Saat Ini (6 Digit)
                </label>
                <input
                  id="cur-pin"
                  type="password"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  value={currentPin}
                  onChange={(e) =>
                    setCurrentPin(e.target.value.replace(/\D/g, "").slice(0, 6))
                  }
                  className="mt-1 min-h-11 w-full rounded-xl border border-border-warm bg-ivory px-4 font-mono tracking-[0.2em]"
                />
              </div>
              <div>
                <label htmlFor="new-pin" className="block text-sm font-medium text-espresso">
                  PIN Baru (6 Digit)
                </label>
                <input
                  id="new-pin"
                  type="password"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  value={newPin}
                  onChange={(e) =>
                    setNewPin(e.target.value.replace(/\D/g, "").slice(0, 6))
                  }
                  className="mt-1 min-h-11 w-full rounded-xl border border-border-warm bg-ivory px-4 font-mono tracking-[0.2em]"
                />
              </div>
              <div>
                <label htmlFor="cnf-pin" className="block text-sm font-medium text-espresso">
                  Konfirmasi PIN Baru
                </label>
                <input
                  id="cnf-pin"
                  type="password"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  value={confirmPin}
                  onChange={(e) =>
                    setConfirmPin(e.target.value.replace(/\D/g, "").slice(0, 6))
                  }
                  className="mt-1 min-h-11 w-full rounded-xl border border-border-warm bg-ivory px-4 font-mono tracking-[0.2em]"
                />
              </div>
              <button
                type="submit"
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-gold-dark px-6 text-xs font-semibold uppercase tracking-wider text-white hover:bg-gold-deep"
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                Simpan PIN Baru
              </button>
            </form>
          </div>

          <aside className="rounded-3xl border border-gold/40 bg-champagne p-6 sm:p-8 space-y-5 xl:col-span-5">
            <h2 className="font-serif text-2xl font-semibold text-espresso">
              Informasi Akun &amp; Bantuan
            </h2>
            <dl className="space-y-3 text-sm">
              <div className="rounded-2xl border border-border-warm bg-white p-4">
                <dt className="text-xs uppercase tracking-wider text-muted">
                  Nomor Invoice Resmi
                </dt>
                <dd className="mt-1 font-mono font-semibold text-espresso">
                  {project.invoiceNumber}
                </dd>
              </div>
              <div className="rounded-2xl border border-border-warm bg-white p-4">
                <dt className="text-xs uppercase tracking-wider text-muted">
                  Wedding Planner Penanggung Jawab
                </dt>
                <dd className="mt-1 font-semibold text-espresso">
                  {project.picPlanner}
                </dd>
                <dd className="text-xs text-espresso-soft">
                  WhatsApp: {project.picPlannerPhone}
                </dd>
              </div>
              <div className="rounded-2xl border border-border-warm bg-white p-4">
                <dt className="text-xs uppercase tracking-wider text-muted">
                  Lupa PIN Akses?
                </dt>
                <dd className="mt-1 text-xs leading-relaxed text-espresso-soft">
                  Jika Anda lupa PIN saat ini, hubungi Wedding Planner kami
                  agar Admin melakukan Reset PIN secara instan.
                </dd>
                <a
                  href={buildWhatsAppLink(
                    project.picPlannerPhone,
                    `Halo Kak ${project.picPlanner}, kami ${project.coupleDisplay} (${project.invoiceNumber}) membutuhkan bantuan Reset PIN Portal Klien.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-gold-dark hover:underline"
                >
                  <span>Minta Reset PIN via WhatsApp</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </dl>
          </aside>
        </div>
      )}

      {/* Upload Bukti Transfer Modal */}
      <ModalDialog
        open={Boolean(uploadTerm)}
        onClose={() => setUploadTerm(null)}
        title={`Unggah Bukti Transfer — ${uploadTerm?.termName || ""}`}
        subtitle={
          uploadTerm
            ? `Nominal tagihan: ${formatIDR(uploadTerm.amount)}`
            : undefined
        }
        maxWidthClass="max-w-lg"
      >
        {uploadTerm && (
          <form onSubmit={handleSubmitProof} className="space-y-4">
            <div className="rounded-xl bg-ivory p-4 text-xs text-espresso-soft space-y-1">
              <p className="font-semibold text-espresso">Transfer ke Rekening Resmi:</p>
              <p>BCA KCU Darmo Surabaya — 088-712-9900 (PT Kemari Cipta Peristiwa)</p>
            </div>

            <div>
              <label htmlFor="proof-file" className="block text-sm font-medium text-espresso">
                Pilih Foto / PDF Bukti Transfer
              </label>
              <input
                id="proof-file"
                type="file"
                accept="image/*,.pdf"
                required
                onChange={handleProofFileChange}
                className="mt-2 block w-full text-sm text-espresso-soft file:mr-4 file:rounded-full file:border-0 file:bg-champagne file:px-4 file:py-2 file:text-xs file:font-semibold file:text-espresso"
              />
              {proofFileName && (
                <p className="mt-2 text-xs font-medium text-emerald-800">
                  File siap diunggah: {proofFileName}
                </p>
              )}
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setUploadTerm(null)}
                className="rounded-full border border-border-warm px-5 py-2 text-xs font-semibold text-espresso-soft"
              >
                Batal
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-full bg-gold-dark px-6 py-2.5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-gold-deep"
              >
                <CreditCard className="h-4 w-4" aria-hidden="true" />
                Kirim Bukti Pembayaran
              </button>
            </div>
          </form>
        )}
      </ModalDialog>

      {/* Document Preview Modal */}
      <ModalDialog
        open={Boolean(previewDoc)}
        onClose={() => setPreviewDoc(null)}
        title={previewDoc?.title || ""}
        subtitle={previewDoc?.type}
        maxWidthClass="max-w-2xl"
      >
        {previewDoc && (
          <div className="space-y-4">
            <p className="text-sm text-espresso-soft">{previewDoc.summary}</p>
            <div className="rounded-2xl border border-border-warm bg-ivory p-5 space-y-2 text-sm text-espresso">
              {previewDoc.contentLines.map((line, i) => (
                <p key={i} className="border-b border-border-warm/60 pb-2 last:border-0 last:pb-0">
                  {line}
                </p>
              ))}
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  const txt = `${previewDoc.title}\n${previewDoc.type}\n\n${previewDoc.summary}\n\n${previewDoc.contentLines.join("\n")}`;
                  const blob = new Blob([txt], { type: "text/plain;charset=utf-8" });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement("a");
                  a.href = url;
                  a.download = `${previewDoc.type.toLowerCase().replace(/\s+/g, "-")}.txt`;
                  a.click();
                  URL.revokeObjectURL(url);
                }}
                className="inline-flex items-center gap-2 rounded-full bg-gold-dark px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-gold-deep"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                Unduh Dokumen
              </button>
            </div>
          </div>
        )}
      </ModalDialog>

      {/* Printable Invoice & Kwitansi Modal */}
      <PrintableInvoiceModal
        open={invoiceModalOpen}
        onClose={() => setInvoiceModalOpen(false)}
        project={project}
        selectedPayment={selectedReceiptTerm}
      />
          </div>
        </div>
      </div>
    </div>
  );
}
