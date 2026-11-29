"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  ClipboardList,
  CreditCard,
  FolderKanban,
  Globe,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Store,
  Trash2,
  X,
} from "lucide-react";
import { LogoMark } from "@/components/LogoMark";
import {
  clearAdminSession,
  confirmBookingAndGenerateCredentials,
  getProjectReadiness,
  mutateProject,
  resetProjectPin,
  updateBookingStatus,
  useAdminSession,
  useKemariDatabase,
} from "@/lib/store";
import { formatDateID, formatIDR } from "@/lib/format";
import { CredentialModal } from "@/components/CredentialModal";
import { ModalDialog } from "@/components/ModalDialog";
import { AdminFinanceTab, AdminScheduleTab } from "./AdminFinanceAndScheduleTab";
import { AdminCmsTab, AdminVendorTab } from "./AdminCmsAndVendorTab";
import { AdminOverviewTab } from "./AdminOverviewTab";
import type {
  BookingStatus,
  MilestoneStatus,
  ProjectVendor,
  RundownSlot,
  TaskPIC,
  VendorCategory,
} from "@/lib/types";

type AdminTab =
  | "overview"
  | "bookings"
  | "projects"
  | "finance"
  | "schedule"
  | "vendors"
  | "cms";

export function AdminDashboardView() {
  const router = useRouter();
  const { db, hydrated } = useKemariDatabase();
  const adminSession = useAdminSession();
  const adminName = adminSession?.name || null;
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  // Credential Modal (after Confirm Booking or Reset PIN)
  const [credModal, setCredModal] = useState<{
    open: boolean;
    coupleDisplay: string;
    invoiceNumber: string;
    plainPin: string;
    whatsapp: string;
    mode: "confirm" | "reset";
  } | null>(null);

  // Project Workspace Editor State
  const [workspaceProjectId, setWorkspaceProjectId] = useState<string>("");
  const [newRundownTime, setNewRundownTime] = useState("17.30 – 18.00");
  const [newRundownSession, setNewRundownSession] =
    useState<RundownSlot["session"]>("Resepsi");
  const [newRundownActivity, setNewRundownActivity] = useState("");
  const [newRundownPic, setNewRundownPic] = useState("Show Caller Kemari");

  const [newWsTaskTitle, setNewWsTaskTitle] = useState("");
  const [newWsTaskPic, setNewWsTaskPic] = useState<TaskPIC>("Tim WO");
  const [newWsTaskDeadline, setNewWsTaskDeadline] = useState("2027-01-20");

  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [rundownModalOpen, setRundownModalOpen] = useState(false);
  const [projectVendorModalOpen, setProjectVendorModalOpen] = useState(false);

  const [selectedMasterVendorId, setSelectedMasterVendorId] = useState("");
  const [pvName, setPvName] = useState("");
  const [pvCategory, setPvCategory] = useState<VendorCategory>("Dekorasi");
  const [pvPicName, setPvPicName] = useState("");
  const [pvPhone, setPvPhone] = useState("");
  const [pvDpStatus, setPvDpStatus] =
    useState<ProjectVendor["dpStatus"]>("Belum DP");
  const [pvContractValue, setPvContractValue] = useState(50000000);
  const [pvCommissionAmount, setPvCommissionAmount] = useState(2500000);
  const [pvTechMeetingNotes, setPvTechMeetingNotes] = useState("");

  const activeWorkspaceProject = useMemo(() => {
    const id = workspaceProjectId || db.projects[0]?.id;
    return db.projects.find((p) => p.id === id) || null;
  }, [db.projects, workspaceProjectId]);

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-20 text-center text-sm text-muted">
        Memuat Panel Admin Kemari...
      </div>
    );
  }

  if (!adminName) {
    return (
      <div className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center px-4 py-20 text-center space-y-5">
        <LogoMark size="md" />
        <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full bg-champagne text-gold-dark">
          <ShieldCheck className="h-7 w-7" aria-hidden="true" />
        </div>
        <h1 className="font-serif text-3xl font-semibold text-espresso">
          Autentikasi Admin &amp; Wedding Planner Diperlukan
        </h1>
        <p className="text-sm text-espresso-soft">
          Silakan masuk melalui tab Admin &amp; Planner pada halaman Login
          untuk mengakses panel manajemen booking, proyek klien, keuangan, dan
          CMS website.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/login"
            className="inline-flex min-h-11 items-center rounded-full bg-gold-dark px-6 text-xs font-semibold uppercase tracking-wider text-white hover:bg-gold-deep"
          >
            Masuk ke Portal Admin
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

  const handleConfirmBooking = async (bookingId: string) => {
    const res = await confirmBookingAndGenerateCredentials(bookingId);
    setCredModal({
      open: true,
      coupleDisplay: res.project.coupleDisplay,
      invoiceNumber: res.invoiceNumber,
      plainPin: res.plainPin,
      whatsapp: res.project.whatsapp,
      mode: "confirm",
    });
  };

  const handleResetPin = async (projectId: string) => {
    const res = await resetProjectPin(projectId);
    setCredModal({
      open: true,
      coupleDisplay: res.coupleDisplay,
      invoiceNumber: res.invoiceNumber,
      plainPin: res.newPlainPin,
      whatsapp: res.whatsapp,
      mode: "reset",
    });
  };

  const handleAddRundown = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!activeWorkspaceProject || !newRundownActivity.trim()) return;
    mutateProject(activeWorkspaceProject.id, (p) => ({
      ...p,
      rundown: [
        ...p.rundown,
        {
          id: `rnd-${Date.now().toString(36)}`,
          timeRange: newRundownTime,
          session: newRundownSession,
          activity: newRundownActivity.trim(),
          location: p.venueName,
          pic: newRundownPic,
          notes: "Diperbarui oleh Wedding Planner",
        },
      ],
    }));
    setNewRundownActivity("");
    setRundownModalOpen(false);
  };

  const handleAddWorkspaceTask = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!activeWorkspaceProject || !newWsTaskTitle.trim()) return;
    mutateProject(activeWorkspaceProject.id, (p) => ({
      ...p,
      tasks: [
        {
          id: `tsk-${Date.now().toString(36)}`,
          title: newWsTaskTitle.trim(),
          pic: newWsTaskPic,
          deadline: newWsTaskDeadline,
          completed: false,
          phase: "Koordinasi WO",
        },
        ...p.tasks,
      ],
    }));
    setNewWsTaskTitle("");
    setTaskModalOpen(false);
  };

  const openProjectVendorModal = () => {
    setSelectedMasterVendorId("");
    setPvName("");
    setPvCategory("Dekorasi");
    setPvPicName("");
    setPvPhone("");
    setPvDpStatus("Belum DP");
    setPvContractValue(50000000);
    setPvCommissionAmount(2500000);
    setPvTechMeetingNotes("");
    setProjectVendorModalOpen(true);
  };

  const handleSelectMasterVendor = (vendorId: string) => {
    setSelectedMasterVendorId(vendorId);
    const match = db.vendors.find((v) => v.id === vendorId);
    if (!match) return;
    setPvName(match.name);
    setPvCategory(match.category);
    setPvPicName(match.picName);
    setPvPhone(match.phone);
    setPvContractValue(match.priceStart);
    setPvCommissionAmount(Math.round(match.priceStart * 0.05));
  };

  const handleAddProjectVendor = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!activeWorkspaceProject || !pvName.trim()) return;
    const item: ProjectVendor = {
      id: `pv-${Date.now().toString(36)}`,
      vendorId: selectedMasterVendorId || undefined,
      name: pvName.trim(),
      category: pvCategory,
      picName: pvPicName.trim() || "PIC Vendor",
      phone: pvPhone.trim() || "0812-0000-0000",
      dpStatus: pvDpStatus,
      contractValue: Number(pvContractValue) || 0,
      commissionAmount: Number(pvCommissionAmount) || 0,
      techMeetingNotes:
        pvTechMeetingNotes.trim() || "Menunggu jadwal Technical Meeting.",
    };
    mutateProject(activeWorkspaceProject.id, (p) => ({
      ...p,
      lockedVendors: [...p.lockedVendors, item],
    }));
    setProjectVendorModalOpen(false);
  };

  const adminInitials = adminName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");

  const NAV_ITEMS: {
    id: AdminTab;
    label: string;
    subtitle: string;
    badge?: number;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    {
      id: "overview",
      label: "Dashboard",
      subtitle: "Ringkasan statistik booking, pemasukan, kesiapan proyek, & agenda terdekat.",
      icon: LayoutDashboard,
    },
    {
      id: "bookings",
      label: "Pengajuan Booking",
      subtitle: "Verifikasi permintaan konsultasi, konfirmasi booking, & terbitkan Invoice + PIN.",
      badge: db.bookings.length,
      icon: ClipboardList,
    },
    {
      id: "projects",
      label: "Proyek Klien",
      subtitle: "Pantau kesiapan acara, perbarui timeline, checklist, dan rundown acara klien.",
      badge: db.projects.length,
      icon: FolderKanban,
    },
    {
      id: "finance",
      label: "Keuangan & Invoice",
      subtitle: "Buat tagihan termin, verifikasi bukti transfer, & rekap komisi vendor.",
      icon: CreditCard,
    },
    {
      id: "schedule",
      label: "Jadwal & Kalender",
      subtitle: "Cek ketersediaan tanggal acara dan kelola agenda meeting, fitting, & Hari-H.",
      icon: Calendar,
    },
    {
      id: "vendors",
      label: "Database Vendor",
      subtitle: "Kelola katalog mitra Surabaya, harga mulai, status aktif, prioritas, & performa.",
      icon: Store,
    },
    {
      id: "cms",
      label: "CMS Konten Website",
      subtitle: "Perbarui paket layanan, portofolio, testimoni, FAQ, artikel blog, & notifikasi.",
      icon: Globe,
    },
  ];

  const activeNav =
    NAV_ITEMS.find((item) => item.id === activeTab) || NAV_ITEMS[0];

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
        <nav aria-label="Navigasi Portal Admin" className="px-3 pt-4 space-y-1">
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
                className={`flex min-h-11 w-full items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-left text-sm transition ${
                  selected
                    ? "border-l-4 border-gold-dark bg-champagne font-semibold text-gold-dark"
                    : "text-espresso-soft hover:bg-ivory hover:text-espresso"
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      selected ? "text-gold-dark" : "text-muted"
                    }`}
                    aria-hidden="true"
                  />
                  <span className="truncate">{item.label}</span>
                </span>
                {typeof item.badge === "number" && (
                  <span
                    className={`rounded-full px-2 py-0.5 font-mono text-[11px] font-semibold ${
                      selected
                        ? "bg-white text-gold-dark"
                        : "bg-ivory text-muted border border-border-warm"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Sidebar Actions */}
      <div className="border-t border-border-warm p-4 space-y-2">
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
            onClick={() => {
              clearAdminSession();
              router.push("/login");
            }}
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
      {/* Sticky Portal Header matching landing page height & Client Portal style */}
      <header className="sticky top-0 z-40 border-b border-border-warm/80 bg-ivory/92 backdrop-blur-md no-print">
        <div className="flex h-20 items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 flex-1 items-center gap-3 sm:gap-5">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Buka menu portal admin"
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

          {/* Logged-in Admin Avatar & Identity Info */}
          <div className="flex shrink-0 items-center gap-3">
            <div
              className="flex items-center gap-3 rounded-full border border-border-warm bg-white p-1.5 text-left sm:py-1.5 sm:pl-1.5 sm:pr-4"
              title={`${adminName} • Lead Planner`}
            >
              <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-gold/50 bg-champagne font-serif text-sm font-bold text-gold-dark">
                <span>{adminInitials || "AD"}</span>
                <span
                  className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-600"
                  aria-hidden="true"
                />
              </div>
              <div className="hidden sm:block leading-tight">
                <p className="font-serif text-sm font-semibold text-espresso">
                  {adminName}
                </p>
                <p className="font-mono text-[10px] text-muted">
                  Lead Planner • Surabaya
                </p>
              </div>
            </div>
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

      {/* Tab 0: Overview Statistics Dashboard */}
      {activeTab === "overview" && (
        <AdminOverviewTab
          onNavigate={(tab) => setActiveTab(tab)}
          onSelectProject={(pid) => setWorkspaceProjectId(pid)}
        />
      )}

      {/* Tab 1: Bookings & Client Credentials */}
      {activeTab === "bookings" && (
        <div className="space-y-8">
          <div className="rounded-2xl border border-border-warm bg-white p-6 space-y-4">
            <div>
              <h2 className="font-serif text-2xl font-semibold text-espresso">
                Daftar Pengajuan Booking Masuk
              </h2>
              <p className="text-sm text-espresso-soft">
                Tekan tombol <strong>&ldquo;Konfirmasi Booking&rdquo;</strong> untuk
                membuat Proyek Pernikahan berstatus <code className="font-mono">Confirmed</code>,
                Nomor Invoice unik, dan PIN akses 6 digit secara atomik.
              </p>
            </div>

            <div className="table-wrapper" tabIndex={0} role="region" aria-label="Tabel Pengajuan Booking">
              <table className="responsive-data-table stack-mobile text-left text-sm">
                <thead>
                  <tr className="border-b border-border-warm bg-ivory text-xs uppercase tracking-wider text-muted">
                    <th className="px-3 py-3">Calon Pengantin</th>
                    <th className="px-3 py-3">Rencana Acara</th>
                    <th className="px-3 py-3">Paket &amp; Tamu</th>
                    <th className="px-3 py-3">Status</th>
                    <th className="px-3 py-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-warm/60">
                  {db.bookings.map((b) => (
                    <tr key={b.id}>
                      <td data-label="Pengantin" className="px-3 py-3">
                        <p className="font-semibold text-espresso">
                          {b.groomName} &amp; {b.brideName}
                        </p>
                        <p className="text-xs text-muted">
                          WA: {b.whatsapp} • {b.email}
                        </p>
                      </td>
                      <td data-label="Acara" className="px-3 py-3 text-xs">
                        <p className="font-medium text-espresso">
                          {formatDateID(b.eventDate)}
                        </p>
                        <p className="text-muted">
                          {b.venuePreference} ({b.city})
                        </p>
                      </td>
                      <td data-label="Paket" className="px-3 py-3 text-xs">
                        <p className="font-medium text-gold-dark">{b.packageName}</p>
                        <p className="text-muted">{b.estimatedGuests} pax</p>
                      </td>
                      <td data-label="Status" className="px-3 py-3">
                        <select
                          aria-label={`Ubah status ${b.groomName} dan ${b.brideName}`}
                          value={b.status}
                          disabled={b.status === "Dikonfirmasi"}
                          onChange={(e) =>
                            updateBookingStatus(b.id, e.target.value as BookingStatus)
                          }
                          className="rounded-lg border border-border-warm bg-ivory px-2.5 py-1 text-xs font-semibold"
                        >
                          <option value="Baru">Baru</option>
                          <option value="Follow-up">Follow-up</option>
                          <option value="Dikonfirmasi">Dikonfirmasi</option>
                          <option value="Dibatalkan">Dibatalkan</option>
                        </select>
                      </td>
                      <td data-label="Aksi" className="px-3 py-3 text-right">
                        {b.status === "Dikonfirmasi" ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 font-mono text-xs font-semibold text-emerald-800">
                            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                            {b.invoiceNumber}
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleConfirmBooking(b.id)}
                            className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-gold-dark px-4 text-xs font-semibold text-white hover:bg-gold-deep"
                          >
                            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                            Konfirmasi Booking
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Active Client Accounts & Reset PIN */}
          <div className="rounded-2xl border border-border-warm bg-white p-6 space-y-4">
            <h2 className="font-serif text-2xl font-semibold text-espresso">
              Manajemen Kredensial &amp; Reset PIN Klien
            </h2>
            <div className="grid gap-4 md:grid-cols-2">
              {db.projects.map((p) => (
                <div
                  key={p.id}
                  className="flex flex-col justify-between gap-3 rounded-2xl border border-border-warm bg-ivory/60 p-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <p className="font-serif text-xl font-semibold text-espresso">
                      {p.coupleDisplay}
                    </p>
                    <p className="font-mono text-xs font-semibold text-gold-dark">
                      {p.invoiceNumber}
                    </p>
                    <p className="text-xs text-muted">
                      PIN diperbarui: {formatDateID(p.pinLastUpdated)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleResetPin(p.id)}
                    className="inline-flex min-h-10 items-center gap-2 rounded-full border border-gold/60 bg-white px-4 text-xs font-semibold text-espresso hover:bg-gold-dark hover:text-white hover:border-gold-dark"
                  >
                    <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                    Reset PIN Klien
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Project Workspace */}
      {activeTab === "projects" && (
        <div className="space-y-6">
          {/* Overview Cards */}
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {db.projects.map((p) => {
              const pct = getProjectReadiness(p);
              const isSelected = activeWorkspaceProject?.id === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setWorkspaceProjectId(p.id)}
                  className={`rounded-2xl border p-5 text-left transition ${
                    isSelected
                      ? "border-gold bg-champagne ring-1 ring-gold"
                      : "border-border-warm bg-white hover:border-gold"
                  }`}
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono font-semibold text-gold-dark">
                      {p.invoiceNumber}
                    </span>
                    <span className="font-mono font-bold text-espresso">{pct}%</span>
                  </div>
                  <h3 className="mt-1.5 font-serif text-xl font-semibold text-espresso">
                    {p.coupleDisplay}
                  </h3>
                  <p className="text-xs text-espresso-soft">
                    {p.venueName} • {formatDateID(p.receptionDate)}
                  </p>
                  <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-champagne-deep">
                    <div
                      className="h-full rounded-full bg-gold-dark"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>

          {activeWorkspaceProject && (
            <div className="rounded-3xl border border-border-warm bg-white p-6 space-y-8">
              <div className="border-b border-border-warm pb-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-widest text-gold-dark">
                    Workspace Sinkronisasi Dashboard Klien
                  </span>
                  <h2 className="font-serif text-2xl font-semibold text-espresso">
                    {activeWorkspaceProject.coupleDisplay} —{" "}
                    {activeWorkspaceProject.packageName} (
                    {formatIDR(activeWorkspaceProject.packagePrice)})
                  </h2>
                </div>
                <span className="rounded-full bg-champagne px-3 py-1 text-xs font-semibold text-espresso">
                  Kesiapan: {getProjectReadiness(activeWorkspaceProject)}%
                </span>
              </div>

              {/* Milestones Editor */}
              <div className="space-y-3">
                <h3 className="font-serif text-xl font-semibold text-espresso">
                  Update Status Timeline Milestones
                </h3>
                <div className="grid gap-3 md:grid-cols-2">
                  {activeWorkspaceProject.milestones.map((ms) => (
                    <div
                      key={ms.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-border-warm bg-ivory p-3.5"
                    >
                      <div className="text-xs">
                        <span className="font-semibold text-gold-dark">{ms.phase}</span>
                        <p className="font-semibold text-espresso">{ms.title}</p>
                      </div>
                      <select
                        aria-label={`Status milestone ${ms.title}`}
                        value={ms.status}
                        onChange={(e) => {
                          const nextStatus = e.target.value as MilestoneStatus;
                          mutateProject(activeWorkspaceProject.id, (p) => ({
                            ...p,
                            milestones: p.milestones.map((m) =>
                              m.id === ms.id ? { ...m, status: nextStatus } : m
                            ),
                          }));
                        }}
                        className="rounded-lg border border-border-warm bg-white px-2.5 py-1 text-xs font-semibold"
                      >
                        <option value="Belum Mulai">Belum Mulai</option>
                        <option value="Sedang Berjalan">Sedang Berjalan</option>
                        <option value="Selesai">Selesai</option>
                      </select>
                    </div>
                  ))}
                </div>
              </div>

              {/* Checklist Editor */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="font-serif text-xl font-semibold text-espresso">
                    Checklist Tugas Proyek ({activeWorkspaceProject.tasks.length})
                  </h3>
                  <button
                    type="button"
                    onClick={() => setTaskModalOpen(true)}
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-gold-dark px-4 text-xs font-semibold text-white hover:bg-gold-deep"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    Tambah Tugas
                  </button>
                </div>
                <div className="grid gap-2 sm:grid-cols-2">
                  {activeWorkspaceProject.tasks.map((t) => (
                    <label
                      key={t.id}
                      className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-border-warm bg-ivory/50 p-3 text-xs"
                    >
                      <input
                        type="checkbox"
                        checked={t.completed}
                        onChange={() =>
                          mutateProject(activeWorkspaceProject.id, (p) => ({
                            ...p,
                            tasks: p.tasks.map((x) =>
                              x.id === t.id ? { ...x, completed: !x.completed } : x
                            ),
                          }))
                        }
                        className="accent-gold-dark"
                      />
                      <span className={t.completed ? "line-through text-muted" : "text-espresso"}>
                        <strong>[{t.pic}]</strong> {t.title}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Locked Vendors Editor */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-serif text-xl font-semibold text-espresso">
                      Vendor Terkunci &amp; Status Bayar Proyek ({activeWorkspaceProject.lockedVendors.length})
                    </h3>
                    <p className="text-xs text-muted">
                      Kelola vendor kontrak proyek ini, status DP/Lunas ke vendor, nilai kontrak, dan komisi WO.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={openProjectVendorModal}
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-gold-dark px-4 text-xs font-semibold text-white hover:bg-gold-deep"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    Kunci Vendor
                  </button>
                </div>

                {activeWorkspaceProject.lockedVendors.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-border-warm bg-ivory/50 p-4 text-xs text-muted">
                    Belum ada vendor terkunci pada proyek ini. Klik <strong>Kunci Vendor</strong> untuk memilih mitra dari Database Vendor atau menambahkan vendor eksternal klien.
                  </p>
                ) : (
                  <div className="grid gap-3 md:grid-cols-2">
                    {activeWorkspaceProject.lockedVendors.map((v) => (
                      <div
                        key={v.id}
                        className="rounded-xl border border-border-warm bg-ivory/60 p-4 space-y-2.5 text-xs"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <span className="font-semibold uppercase tracking-wider text-gold-dark">
                              {v.category}
                            </span>
                            <p className="font-serif text-lg font-semibold text-espresso">
                              {v.name}
                            </p>
                            <p className="text-muted">
                              PIC: {v.picName} ({v.phone})
                            </p>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <select
                              aria-label={`Status DP ${v.name}`}
                              value={v.dpStatus}
                              onChange={(e) => {
                                const nextDp = e.target.value as ProjectVendor["dpStatus"];
                                mutateProject(activeWorkspaceProject.id, (p) => ({
                                  ...p,
                                  lockedVendors: p.lockedVendors.map((lv) =>
                                    lv.id === v.id ? { ...lv, dpStatus: nextDp } : lv
                                  ),
                                }));
                              }}
                              className="rounded-lg border border-border-warm bg-white px-2.5 py-1 text-xs font-semibold text-espresso"
                            >
                              <option value="Belum DP">Belum DP</option>
                              <option value="DP Terbayar">DP Terbayar</option>
                              <option value="Lunas">Lunas</option>
                            </select>
                            <button
                              type="button"
                              onClick={() =>
                                mutateProject(activeWorkspaceProject.id, (p) => ({
                                  ...p,
                                  lockedVendors: p.lockedVendors.filter(
                                    (lv) => lv.id !== v.id
                                  ),
                                }))
                              }
                              aria-label={`Lepas vendor ${v.name}`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted hover:bg-red-50 hover:text-crimson-lux"
                            >
                              <Trash2 className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-4 border-t border-border-warm/60 pt-2 text-espresso-soft">
                          <span>
                            Kontrak: <strong className="font-mono text-espresso">{formatIDR(v.contractValue)}</strong>
                          </span>
                          <span>
                            Komisi WO: <strong className="font-mono text-emerald-700">{formatIDR(v.commissionAmount)}</strong>
                          </span>
                        </div>
                        <p className="rounded-lg bg-white px-3 py-2 text-espresso-soft">
                          Catatan TM: {v.techMeetingNotes}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Rundown Editor */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="font-serif text-xl font-semibold text-espresso">
                    Rundown Acara (Live ke Dashboard Klien)
                  </h3>
                  <button
                    type="button"
                    onClick={() => setRundownModalOpen(true)}
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-gold-dark px-4 text-xs font-semibold text-white hover:bg-gold-deep"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    Tambah Slot Rundown
                  </button>
                </div>

                <div className="space-y-2">
                  {activeWorkspaceProject.rundown.map((slot) => (
                    <div
                      key={slot.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-border-warm bg-ivory/70 px-4 py-2.5 text-xs"
                    >
                      <div>
                        <span className="font-mono font-semibold text-gold-dark">
                          {slot.timeRange}
                        </span>{" "}
                        • <strong>[{slot.session}]</strong> {slot.activity} ({slot.pic})
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          mutateProject(activeWorkspaceProject.id, (p) => ({
                            ...p,
                            rundown: p.rundown.filter((r) => r.id !== slot.id),
                          }))
                        }
                        aria-label={`Hapus slot ${slot.activity}`}
                        className="text-muted hover:text-crimson-lux"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === "finance" && <AdminFinanceTab />}
      {activeTab === "schedule" && <AdminScheduleTab />}
      {activeTab === "vendors" && <AdminVendorTab />}
      {activeTab === "cms" && <AdminCmsTab />}

      {credModal && (
        <CredentialModal
          open={credModal.open}
          onClose={() => setCredModal(null)}
          coupleDisplay={credModal.coupleDisplay}
          invoiceNumber={credModal.invoiceNumber}
          plainPin={credModal.plainPin}
          whatsapp={credModal.whatsapp}
          mode={credModal.mode}
        />
      )}

      {/* Modal Tambah Tugas Workspace */}
      <ModalDialog
        open={taskModalOpen}
        onClose={() => setTaskModalOpen(false)}
        title="Tambah Tugas Checklist Proyek"
        subtitle={activeWorkspaceProject ? `Proyek: ${activeWorkspaceProject.coupleDisplay}` : undefined}
        maxWidthClass="max-w-lg"
      >
        <form onSubmit={handleAddWorkspaceTask} className="space-y-4">
          <div>
            <label htmlFor="ws-task-title" className="block text-sm font-medium text-espresso">
              Judul Tugas
            </label>
            <input
              id="ws-task-title"
              type="text"
              required
              value={newWsTaskTitle}
              onChange={(e) => setNewWsTaskTitle(e.target.value)}
              placeholder="Contoh: Finalisasi daftar lagu kirab"
              className="mt-1 min-h-11 w-full rounded-xl border border-border-warm bg-ivory px-3.5 text-sm"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="ws-task-pic" className="block text-sm font-medium text-espresso">
                Penanggung Jawab (PIC)
              </label>
              <select
                id="ws-task-pic"
                value={newWsTaskPic}
                onChange={(e) => setNewWsTaskPic(e.target.value as TaskPIC)}
                className="mt-1 min-h-11 w-full rounded-xl border border-border-warm bg-ivory px-3.5 text-sm"
              >
                <option value="Tim WO">Tim WO</option>
                <option value="Klien">Klien</option>
                <option value="Vendor">Vendor</option>
              </select>
            </div>
            <div>
              <label htmlFor="ws-task-deadline" className="block text-sm font-medium text-espresso">
                Tenggat Waktu
              </label>
              <input
                id="ws-task-deadline"
                type="date"
                value={newWsTaskDeadline}
                onChange={(e) => setNewWsTaskDeadline(e.target.value)}
                className="mt-1 min-h-11 w-full rounded-xl border border-border-warm bg-ivory px-3.5 text-sm"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setTaskModalOpen(false)}
              className="rounded-full border border-border-warm px-5 py-2 text-xs font-semibold text-espresso-soft"
            >
              Batal
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-full bg-gold-dark px-5 py-2 text-xs font-semibold uppercase tracking-wider text-white hover:bg-gold-deep"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Simpan Tugas
            </button>
          </div>
        </form>
      </ModalDialog>

      {/* Modal Tambah Slot Rundown */}
      <ModalDialog
        open={rundownModalOpen}
        onClose={() => setRundownModalOpen(false)}
        title="Tambah Slot Rundown Acara"
        subtitle={activeWorkspaceProject ? `Tersinkronisasi ke dashboard ${activeWorkspaceProject.coupleDisplay}` : undefined}
        maxWidthClass="max-w-lg"
      >
        <form onSubmit={handleAddRundown} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="rnd-time" className="block text-sm font-medium text-espresso">
                Rentang Waktu
              </label>
              <input
                id="rnd-time"
                type="text"
                required
                value={newRundownTime}
                onChange={(e) => setNewRundownTime(e.target.value)}
                placeholder="17.30 – 18.00"
                className="mt-1 min-h-11 w-full rounded-xl border border-border-warm bg-ivory px-3.5 font-mono text-sm"
              />
            </div>
            <div>
              <label htmlFor="rnd-session" className="block text-sm font-medium text-espresso">
                Sesi Acara
              </label>
              <select
                id="rnd-session"
                value={newRundownSession}
                onChange={(e) =>
                  setNewRundownSession(e.target.value as RundownSlot["session"])
                }
                className="mt-1 min-h-11 w-full rounded-xl border border-border-warm bg-ivory px-3.5 text-sm"
              >
                <option value="Persiapan">Persiapan</option>
                <option value="Akad / Pemberkatan">Akad / Pemberkatan</option>
                <option value="Resepsi">Resepsi</option>
                <option value="After Party">After Party</option>
              </select>
            </div>
          </div>
          <div>
            <label htmlFor="rnd-activity" className="block text-sm font-medium text-espresso">
              Aktivitas
            </label>
            <input
              id="rnd-activity"
              type="text"
              required
              value={newRundownActivity}
              onChange={(e) => setNewRundownActivity(e.target.value)}
              placeholder="Contoh: Briefing Keluarga & Usher"
              className="mt-1 min-h-11 w-full rounded-xl border border-border-warm bg-ivory px-3.5 text-sm"
            />
          </div>
          <div>
            <label htmlFor="rnd-pic" className="block text-sm font-medium text-espresso">
              PIC Pelaksana
            </label>
            <input
              id="rnd-pic"
              type="text"
              value={newRundownPic}
              onChange={(e) => setNewRundownPic(e.target.value)}
              className="mt-1 min-h-11 w-full rounded-xl border border-border-warm bg-ivory px-3.5 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setRundownModalOpen(false)}
              className="rounded-full border border-border-warm px-5 py-2 text-xs font-semibold text-espresso-soft"
            >
              Batal
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-full bg-gold-dark px-5 py-2 text-xs font-semibold uppercase tracking-wider text-white hover:bg-gold-deep"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Simpan Slot
            </button>
          </div>
        </form>
      </ModalDialog>

      {/* Modal Kunci Vendor ke Proyek */}
      <ModalDialog
        open={projectVendorModalOpen}
        onClose={() => setProjectVendorModalOpen(false)}
        title="Kunci Vendor ke Proyek Klien"
        subtitle={
          activeWorkspaceProject
            ? `Proyek: ${activeWorkspaceProject.coupleDisplay}`
            : undefined
        }
        maxWidthClass="max-w-xl"
      >
        <form onSubmit={handleAddProjectVendor} className="space-y-4">
          <div>
            <label htmlFor="pv-master" className="block text-sm font-medium text-espresso">
              Pilih dari Database Vendor (Opsional)
            </label>
            <select
              id="pv-master"
              value={selectedMasterVendorId}
              onChange={(e) => handleSelectMasterVendor(e.target.value)}
              className="mt-1 min-h-11 w-full rounded-xl border border-border-warm bg-ivory px-3.5 text-sm"
            >
              <option value="">-- Input Vendor Manual / Bawaan Klien --</option>
              {db.vendors
                .filter((v) => (v.status ?? "Aktif") === "Aktif")
                .map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.isPriority ? "★ " : ""}
                    {v.name} ({v.category} — Mulai {formatIDR(v.priceStart)})
                  </option>
                ))}
            </select>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="pv-name" className="block text-sm font-medium text-espresso">
                Nama Vendor
              </label>
              <input
                id="pv-name"
                type="text"
                required
                value={pvName}
                onChange={(e) => setPvName(e.target.value)}
                placeholder="Nama vendor terpilih"
                className="mt-1 min-h-11 w-full rounded-xl border border-border-warm bg-ivory px-3.5 text-sm"
              />
            </div>
            <div>
              <label htmlFor="pv-cat" className="block text-sm font-medium text-espresso">
                Kategori
              </label>
              <select
                id="pv-cat"
                value={pvCategory}
                onChange={(e) => setPvCategory(e.target.value as VendorCategory)}
                className="mt-1 min-h-11 w-full rounded-xl border border-border-warm bg-ivory px-3.5 text-sm"
              >
                <option value="Venue">Venue</option>
                <option value="Katering">Katering</option>
                <option value="Dekorasi">Dekorasi</option>
                <option value="MUA & Attire">MUA &amp; Attire</option>
                <option value="Dokumentasi">Dokumentasi</option>
                <option value="Entertainment">Entertainment</option>
              </select>
            </div>
            <div>
              <label htmlFor="pv-pic" className="block text-sm font-medium text-espresso">
                Nama PIC
              </label>
              <input
                id="pv-pic"
                type="text"
                value={pvPicName}
                onChange={(e) => setPvPicName(e.target.value)}
                className="mt-1 min-h-11 w-full rounded-xl border border-border-warm bg-ivory px-3.5 text-sm"
              />
            </div>
            <div>
              <label htmlFor="pv-phone" className="block text-sm font-medium text-espresso">
                Telepon / WhatsApp
              </label>
              <input
                id="pv-phone"
                type="text"
                value={pvPhone}
                onChange={(e) => setPvPhone(e.target.value)}
                className="mt-1 min-h-11 w-full rounded-xl border border-border-warm bg-ivory px-3.5 text-sm"
              />
            </div>
            <div>
              <label htmlFor="pv-contract" className="block text-sm font-medium text-espresso">
                Nilai Kontrak (IDR)
              </label>
              <input
                id="pv-contract"
                type="number"
                min={0}
                value={pvContractValue}
                onChange={(e) => setPvContractValue(Number(e.target.value))}
                className="mt-1 min-h-11 w-full rounded-xl border border-border-warm bg-ivory px-3.5 font-mono text-sm"
              />
            </div>
            <div>
              <label htmlFor="pv-comm" className="block text-sm font-medium text-espresso">
                Komisi WO (IDR)
              </label>
              <input
                id="pv-comm"
                type="number"
                min={0}
                value={pvCommissionAmount}
                onChange={(e) => setPvCommissionAmount(Number(e.target.value))}
                className="mt-1 min-h-11 w-full rounded-xl border border-border-warm bg-ivory px-3.5 font-mono text-sm"
              />
            </div>
            <div>
              <label htmlFor="pv-dp" className="block text-sm font-medium text-espresso">
                Status Pembayaran ke Vendor
              </label>
              <select
                id="pv-dp"
                value={pvDpStatus}
                onChange={(e) =>
                  setPvDpStatus(e.target.value as ProjectVendor["dpStatus"])
                }
                className="mt-1 min-h-11 w-full rounded-xl border border-border-warm bg-ivory px-3.5 text-sm"
              >
                <option value="Belum DP">Belum DP</option>
                <option value="DP Terbayar">DP Terbayar</option>
                <option value="Lunas">Lunas</option>
              </select>
            </div>
            <div>
              <label htmlFor="pv-tm" className="block text-sm font-medium text-espresso">
                Catatan Technical Meeting
              </label>
              <input
                id="pv-tm"
                type="text"
                value={pvTechMeetingNotes}
                onChange={(e) => setPvTechMeetingNotes(e.target.value)}
                placeholder="Jadwal loading, brief khusus..."
                className="mt-1 min-h-11 w-full rounded-xl border border-border-warm bg-ivory px-3.5 text-sm"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setProjectVendorModalOpen(false)}
              className="rounded-full border border-border-warm px-5 py-2 text-xs font-semibold text-espresso-soft"
            >
              Batal
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-full bg-gold-dark px-5 py-2 text-xs font-semibold uppercase tracking-wider text-white hover:bg-gold-deep"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Kunci ke Proyek
            </button>
          </div>
        </form>
      </ModalDialog>
          </div>
        </div>
      </div>
    </div>
  );
}
