"use client";

import { useSyncExternalStore } from "react";
import { INITIAL_DATABASE } from "./seed";
import { generateRandomPin, hashPin } from "./crypto";
import { computeProjectReadiness } from "./format";
import type {
  AdminSession,
  BookingInquiry,
  BookingStatus,
  ChecklistTask,
  ClientSession,
  DiscussionMessage,
  FAQItem,
  GuestItem,
  KemariDatabase,
  MilestoneStatus,
  MoodboardItem,
  PackageAddOn,
  PaymentTerm,
  PortfolioItem,
  ProjectVendor,
  RundownSlot,
  ScheduleEvent,
  SeatingTable,
  Testimonial,
  VendorPartner,
  WeddingPackage,
  WeddingProject,
  BlogPost,
} from "./types";

const DB_KEY = "kemari_wo_db_v1";
const CLIENT_SESSION_KEY = "kemari_wo_client_session_v1";
const ADMIN_SESSION_KEY = "kemari_wo_admin_session_v1";
const DB_EVENT = "kemari-db-updated";
const SESSION_EVENT = "kemari-session-updated";

function cloneSeed(): KemariDatabase {
  return JSON.parse(JSON.stringify(INITIAL_DATABASE)) as KemariDatabase;
}

let cachedDbRaw: string | null = null;
let cachedDbSnapshot: KemariDatabase = INITIAL_DATABASE;

export function loadDatabase(): KemariDatabase {
  if (typeof window === "undefined") return INITIAL_DATABASE;
  try {
    const raw = window.localStorage.getItem(DB_KEY);
    if (!raw) {
      const seed = cloneSeed();
      const serialized = JSON.stringify(seed);
      window.localStorage.setItem(DB_KEY, serialized);
      cachedDbRaw = serialized;
      cachedDbSnapshot = seed;
      return seed;
    }
    if (raw === cachedDbRaw) {
      return cachedDbSnapshot;
    }
    const parsed = JSON.parse(raw) as KemariDatabase;
    if (!parsed || typeof parsed !== "object" || !Array.isArray(parsed.projects)) {
      const seed = cloneSeed();
      const serialized = JSON.stringify(seed);
      window.localStorage.setItem(DB_KEY, serialized);
      cachedDbRaw = serialized;
      cachedDbSnapshot = seed;
      return seed;
    }
    cachedDbRaw = raw;
    cachedDbSnapshot = parsed;
    return parsed;
  } catch {
    return INITIAL_DATABASE;
  }
}

export function saveDatabase(db: KemariDatabase): void {
  if (typeof window === "undefined") return;
  const serialized = JSON.stringify(db);
  cachedDbRaw = serialized;
  cachedDbSnapshot = db;
  window.localStorage.setItem(DB_KEY, serialized);
  window.dispatchEvent(new CustomEvent(DB_EVENT));
}

export function resetDatabaseToSeed(): KemariDatabase {
  const seed = cloneSeed();
  saveDatabase(seed);
  return seed;
}

function subscribeDb(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(DB_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(DB_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

function subscribeHydrated(): () => void {
  return () => {};
}

export function useHydrated(): boolean {
  return useSyncExternalStore(
    subscribeHydrated,
    () => true,
    () => false
  );
}

export function useKemariDatabase() {
  const db = useSyncExternalStore(
    subscribeDb,
    loadDatabase,
    () => INITIAL_DATABASE
  );
  const hydrated = useHydrated();

  const updateDb = (updater: (current: KemariDatabase) => KemariDatabase) => {
    const current = loadDatabase();
    const next = updater(current);
    saveDatabase(next);
    return next;
  };

  return { db, hydrated, updateDb };
}

let cachedClientSessRaw: string | null = null;
let cachedClientSess: ClientSession | null = null;

// Session Helpers
export function getClientSession(): ClientSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(CLIENT_SESSION_KEY);
    if (!raw) {
      cachedClientSessRaw = null;
      cachedClientSess = null;
      return null;
    }
    if (raw === cachedClientSessRaw) {
      return cachedClientSess;
    }
    const session = JSON.parse(raw) as ClientSession;
    if (new Date(session.expiresAt).getTime() < Date.now()) {
      window.localStorage.removeItem(CLIENT_SESSION_KEY);
      cachedClientSessRaw = null;
      cachedClientSess = null;
      return null;
    }
    cachedClientSessRaw = raw;
    cachedClientSess = session;
    return session;
  } catch {
    return null;
  }
}

export function setClientSession(project: WeddingProject): ClientSession {
  const now = new Date();
  const expires = new Date(now.getTime() + 24 * 60 * 60 * 1000);
  const session: ClientSession = {
    role: "client",
    projectId: project.id,
    invoiceNumber: project.invoiceNumber,
    coupleDisplay: project.coupleDisplay,
    loggedInAt: now.toISOString(),
    expiresAt: expires.toISOString(),
  };
  if (typeof window !== "undefined") {
    const raw = JSON.stringify(session);
    cachedClientSessRaw = raw;
    cachedClientSess = session;
    window.localStorage.setItem(CLIENT_SESSION_KEY, raw);
    window.dispatchEvent(new CustomEvent(SESSION_EVENT));
  }
  return session;
}

export function clearClientSession(): void {
  if (typeof window !== "undefined") {
    cachedClientSessRaw = null;
    cachedClientSess = null;
    window.localStorage.removeItem(CLIENT_SESSION_KEY);
    window.dispatchEvent(new CustomEvent(SESSION_EVENT));
  }
}

let cachedAdminSessRaw: string | null = null;
let cachedAdminSess: AdminSession | null = null;

export function getAdminSession(): AdminSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(ADMIN_SESSION_KEY);
    if (!raw) {
      cachedAdminSessRaw = null;
      cachedAdminSess = null;
      return null;
    }
    if (raw === cachedAdminSessRaw) {
      return cachedAdminSess;
    }
    const session = JSON.parse(raw) as AdminSession;
    if (new Date(session.expiresAt).getTime() < Date.now()) {
      window.localStorage.removeItem(ADMIN_SESSION_KEY);
      cachedAdminSessRaw = null;
      cachedAdminSess = null;
      return null;
    }
    cachedAdminSessRaw = raw;
    cachedAdminSess = session;
    return session;
  } catch {
    return null;
  }
}

export function setAdminSession(name: string, email: string): AdminSession {
  const now = new Date();
  const expires = new Date(now.getTime() + 24 * 60 * 60 * 1000);
  const session: AdminSession = {
    role: "admin",
    name,
    email,
    loggedInAt: now.toISOString(),
    expiresAt: expires.toISOString(),
  };
  if (typeof window !== "undefined") {
    const raw = JSON.stringify(session);
    cachedAdminSessRaw = raw;
    cachedAdminSess = session;
    window.localStorage.setItem(ADMIN_SESSION_KEY, raw);
    window.dispatchEvent(new CustomEvent(SESSION_EVENT));
  }
  return session;
}

export function clearAdminSession(): void {
  if (typeof window !== "undefined") {
    cachedAdminSessRaw = null;
    cachedAdminSess = null;
    window.localStorage.removeItem(ADMIN_SESSION_KEY);
    window.dispatchEvent(new CustomEvent(SESSION_EVENT));
  }
}

function subscribeSession(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(SESSION_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(SESSION_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

export function useClientSession(): ClientSession | null {
  return useSyncExternalStore(
    subscribeSession,
    getClientSession,
    () => null
  );
}

export function useAdminSession(): AdminSession | null {
  return useSyncExternalStore(
    subscribeSession,
    getAdminSession,
    () => null
  );
}

export function verifyProjectPayment(projectId: string, payId: string): void {
  const db = loadDatabase();
  const project = db.projects.find((p) => p.id === projectId);
  if (!project) return;
  const todayIso = new Date().toISOString().slice(0, 10);
  const receiptNo = `KWT-${project.invoiceNumber.replace("INV-WO-", "")}-${Date.now()
    .toString()
    .slice(-3)}`;

  db.projects = db.projects.map((p) =>
    p.id === projectId
      ? {
          ...p,
          payments: p.payments.map((pay) =>
            pay.id === payId
              ? {
                  ...pay,
                  status: "Terverifikasi",
                  verifiedAt: todayIso,
                  receiptNumber: receiptNo,
                }
              : pay
          ),
        }
      : p
  );
  saveDatabase(db);
}

// Domain Operations
export function submitPublicBooking(
  payload: Omit<BookingInquiry, "id" | "status" | "createdAt">
): BookingInquiry {
  const db = loadDatabase();
  const inquiry: BookingInquiry = {
    ...payload,
    id: `bkg-${Date.now().toString(36)}`,
    status: "Baru",
    createdAt: new Date().toISOString(),
  };
  db.bookings = [inquiry, ...db.bookings];
  saveDatabase(db);
  return inquiry;
}

export function updateBookingStatus(bookingId: string, status: BookingStatus): void {
  const db = loadDatabase();
  db.bookings = db.bookings.map((b) => (b.id === bookingId ? { ...b, status } : b));
  saveDatabase(db);
}

export async function confirmBookingAndGenerateCredentials(
  bookingId: string
): Promise<{
  project: WeddingProject;
  invoiceNumber: string;
  plainPin: string;
}> {
  const db = loadDatabase();
  const booking = db.bookings.find((b) => b.id === bookingId);
  if (!booking) {
    throw new Error("Data pengajuan booking tidak ditemukan.");
  }

  const pkg = db.packages.find((p) => p.id === booking.packageId) || db.packages[1];
  const year = new Date().getFullYear();
  const nextSeq = 113 + db.projects.length;
  const invoiceNumber = `INV-WO-${year}-${String(nextSeq).padStart(4, "0")}`;
  const plainPin = generateRandomPin();
  const pinHash = await hashPin(plainPin);

  const projectId = `proj-${Date.now().toString(36)}`;
  const todayIso = new Date().toISOString().slice(0, 10);

  const project: WeddingProject = {
    id: projectId,
    invoiceNumber,
    pinHash,
    pinLastUpdated: todayIso,
    status: "Confirmed",
    groomName: booking.groomName,
    brideName: booking.brideName,
    coupleDisplay: `${booking.groomName} & ${booking.brideName}`,
    whatsapp: booking.whatsapp,
    email: booking.email,
    akadDate: booking.eventDate,
    akadTime: "08.00 – 10.00 WIB",
    receptionDate: booking.eventDate,
    receptionTime: "18.30 – 21.30 WIB",
    venueName: booking.venuePreference || "Akan Ditetapkan Bersama Planner",
    venueAddress: `${booking.city || "Surabaya"}, Jawa Timur`,
    city: booking.city || "Surabaya",
    packageId: pkg.id,
    packageName: pkg.name,
    packagePrice: pkg.price,
    picPlanner: "Amanda Salsabila",
    picPlannerPhone: "0812-3456-7890",
    operationalExpense: Math.round(pkg.price * 0.12),
    createdAt: todayIso,
    milestones: [
      {
        id: `ms-${projectId}-1`,
        phase: "H-12 Bulan",
        title: "Kunci Tanggal, Venue & Konsep Visual",
        description: "Kick-off meeting bersama Wedding Planner & penyusunan moodboard awal.",
        targetDate: todayIso,
        status: "Sedang Berjalan",
      },
      {
        id: `ms-${projectId}-2`,
        phase: "H-6 Bulan",
        title: "Kurasi Vendor Inti",
        description: "Penentuan dekorasi, katering, MUA, busana, & dokumentasi.",
        targetDate: booking.eventDate,
        status: "Belum Mulai",
      },
      {
        id: `ms-${projectId}-3`,
        phase: "H-3 Bulan",
        title: "Food Tasting, Fitting & Distribusi RSVP",
        description: "Finalisasi menu, fitting pertama, & buka tautan RSVP tamu.",
        targetDate: booking.eventDate,
        status: "Belum Mulai",
      },
      {
        id: `ms-${projectId}-4`,
        phase: "H-1 Bulan",
        title: "Technical Meeting & Seating Chart",
        description: "Rapat koordinasi semua vendor dan penetapan meja VIP.",
        targetDate: booking.eventDate,
        status: "Belum Mulai",
      },
      {
        id: `ms-${projectId}-5`,
        phase: "Hari-H",
        title: "Eksekusi Akad & Resepsi",
        description: "Koordinasi penuh oleh tim Kemari Wedding Organizer.",
        targetDate: booking.eventDate,
        status: "Belum Mulai",
      },
    ],
    tasks: [
      {
        id: `tsk-${projectId}-1`,
        title: "Lengkapi data profil keluarga inti & panitia",
        pic: "Klien",
        deadline: todayIso,
        completed: false,
        phase: "H-12 Bulan",
      },
      {
        id: `tsk-${projectId}-2`,
        title: "Survey & konfirmasi layout venue Surabaya",
        pic: "Tim WO",
        deadline: booking.eventDate,
        completed: false,
        phase: "H-12 Bulan",
      },
      {
        id: `tsk-${projectId}-3`,
        title: "Unggah referensi moodboard dekorasi & busana",
        pic: "Klien",
        deadline: booking.eventDate,
        completed: false,
        phase: "H-6 Bulan",
      },
    ],
    budgets: [
      {
        id: `bdg-${projectId}-1`,
        category: "Jasa WO",
        itemName: pkg.name,
        targetAmount: pkg.price,
        realizedAmount: pkg.price,
        notes: "Sesuai kontrak paket awal.",
      },
      {
        id: `bdg-${projectId}-2`,
        category: "Venue",
        itemName: booking.venuePreference || "Venue Ballroom Surabaya",
        targetAmount: 75000000,
        realizedAmount: 0,
        notes: "Estimasi awal menunggu finalisasi kontrak venue.",
      },
      {
        id: `bdg-${projectId}-3`,
        category: "Katering",
        itemName: `Estimasi Katering (${booking.estimatedGuests} pax)`,
        targetAmount: booking.estimatedGuests * 275000,
        realizedAmount: 0,
        notes: "Menunggu sesi food tasting.",
      },
      {
        id: `bdg-${projectId}-4`,
        category: "Dekorasi",
        itemName: "Dekorasi Pelaminan & Floral",
        targetAmount: 55000000,
        realizedAmount: 0,
        notes: "Akan dikurasi pada fase H-6 bulan.",
      },
      {
        id: `bdg-${projectId}-5`,
        category: "MUA",
        itemName: "Makeup & Busana Pengantin",
        targetAmount: 25000000,
        realizedAmount: 0,
        notes: "Akan dijadwalkan test makeup.",
      },
      {
        id: `bdg-${projectId}-6`,
        category: "Dokumentasi",
        itemName: "Foto & Video Sinematik",
        targetAmount: 28000000,
        realizedAmount: 0,
        notes: "Belum dipilih.",
      },
    ],
    payments: [
      {
        id: `pay-${projectId}-1`,
        termName: "Booking Fee",
        description: "Booking Fee Penguncian Tanggal & Aktivasi Portal Klien",
        dueDate: todayIso,
        amount: Math.min(15000000, Math.round(pkg.price * 0.15)),
        status: "Terverifikasi",
        proofFileName: "booking-fee-confirmed.jpg",
        uploadedAt: todayIso,
        verifiedAt: todayIso,
        receiptNumber: `KWT-${year}-${String(nextSeq).padStart(4, "0")}-01`,
      },
      {
        id: `pay-${projectId}-2`,
        termName: "DP 1",
        description: `Termin DP 1 (30% ${pkg.name})`,
        dueDate: todayIso,
        amount: Math.round(pkg.price * 0.3),
        status: "Belum Bayar",
      },
      {
        id: `pay-${projectId}-3`,
        termName: "DP 2",
        description: `Termin DP 2 (40% ${pkg.name})`,
        dueDate: booking.eventDate,
        amount: Math.round(pkg.price * 0.4),
        status: "Belum Bayar",
      },
      {
        id: `pay-${projectId}-4`,
        termName: "Pelunasan",
        description: "Pelunasan Sisa Paket (H-14)",
        dueDate: booking.eventDate,
        amount:
          pkg.price -
          Math.min(15000000, Math.round(pkg.price * 0.15)) -
          Math.round(pkg.price * 0.3) -
          Math.round(pkg.price * 0.4),
        status: "Belum Bayar",
      },
    ],
    tables: [
      {
        id: `tbl-${projectId}-1`,
        name: "Meja VIP 1 — Keluarga Mempelai",
        capacity: 10,
        zone: "Front Stage",
      },
    ],
    guests: [],
    lockedVendors: [],
    rundown: [
      {
        id: `rnd-${projectId}-1`,
        timeRange: "08.00 – 10.00",
        session: "Akad / Pemberkatan",
        activity: "Prosesi Akad Nikah / Pemberkatan",
        location: booking.venuePreference || "Venue Utama",
        pic: "Lead Planner Kemari",
        notes: "Jadwal awal hasil konfirmasi booking.",
      },
      {
        id: `rnd-${projectId}-2`,
        timeRange: "18.30 – 21.30",
        session: "Resepsi",
        activity: "Resepsi Pernikahan",
        location: booking.venuePreference || "Ballroom Utama",
        pic: "Seluruh Tim Kemari",
        notes: "Detail acara akan diperbarui setelah Technical Meeting.",
      },
    ],
    documents: [
      {
        id: `doc-${projectId}-1`,
        title: `Kontrak Kerja Sama ${invoiceNumber}`,
        type: "Kontrak Kerja Sama",
        updatedAt: todayIso,
        summary: `Perjanjian resmi paket ${pkg.name} untuk acara tanggal ${booking.eventDate}.`,
        contentLines: [
          `Nomor Invoice: ${invoiceNumber}`,
          `Pasangan: ${booking.groomName} & ${booking.brideName}`,
          `Paket: ${pkg.name}`,
          `Estimasi Tamu: ${booking.estimatedGuests} pax`,
          `Lokasi: ${booking.venuePreference || booking.city}`,
        ],
      },
    ],
    moodboard: [],
    discussions: [
      {
        id: `dsc-${projectId}-1`,
        topic: "Selamat Datang di Kemari Portal",
        senderName: "Amanda Salsabila",
        senderRole: "Wedding Planner",
        message: `Selamat datang Kak ${booking.groomName} & Kak ${booking.brideName}! Portal proyek pernikahan Anda telah aktif. Mari mulai menyusun persiapan indah menuju Hari-H.`,
        createdAt: todayIso,
      },
    ],
  };

  db.bookings = db.bookings.map((b) =>
    b.id === bookingId
      ? { ...b, status: "Dikonfirmasi", projectId, invoiceNumber }
      : b
  );
  db.projects = [project, ...db.projects];
  db.scheduleEvents = [
    {
      id: `sch-${projectId}`,
      title: `HARI-H: Pernikahan ${project.coupleDisplay}`,
      type: "Hari-H",
      date: booking.eventDate,
      time: "07.00 – 22.00 WIB",
      location: project.venueName,
      projectId,
      coupleName: project.coupleDisplay,
      notes: `Paket ${pkg.name} (${booking.estimatedGuests} tamu)`,
    },
    ...db.scheduleEvents,
  ];
  db.notifications = [
    {
      id: `ntf-${Date.now().toString(36)}`,
      channel: "WhatsApp",
      recipient: `${project.coupleDisplay} (${project.whatsapp})`,
      subject: "Aktivasi Akun Klien & Kredensial Invoice",
      message: `Invoice ${invoiceNumber} diterbitkan dengan PIN akses portal terenkripsi.`,
      sentAt: new Date().toLocaleString("id-ID"),
      status: "Terkirim",
    },
    ...db.notifications,
  ];

  saveDatabase(db);
  return { project, invoiceNumber, plainPin };
}

export async function resetProjectPin(projectId: string): Promise<{
  invoiceNumber: string;
  newPlainPin: string;
  coupleDisplay: string;
  whatsapp: string;
}> {
  const db = loadDatabase();
  const target = db.projects.find((p) => p.id === projectId);
  if (!target) throw new Error("Proyek tidak ditemukan.");
  const newPlainPin = generateRandomPin();
  const newHash = await hashPin(newPlainPin);
  const todayIso = new Date().toISOString().slice(0, 10);

  db.projects = db.projects.map((p) =>
    p.id === projectId ? { ...p, pinHash: newHash, pinLastUpdated: todayIso } : p
  );
  saveDatabase(db);
  return {
    invoiceNumber: target.invoiceNumber,
    newPlainPin,
    coupleDisplay: target.coupleDisplay,
    whatsapp: target.whatsapp,
  };
}

export async function changeClientPin(
  projectId: string,
  newPin: string
): Promise<void> {
  const db = loadDatabase();
  const newHash = await hashPin(newPin);
  const todayIso = new Date().toISOString().slice(0, 10);
  db.projects = db.projects.map((p) =>
    p.id === projectId ? { ...p, pinHash: newHash, pinLastUpdated: todayIso } : p
  );
  saveDatabase(db);
}

export function mutateProject(
  projectId: string,
  updater: (project: WeddingProject) => WeddingProject
): void {
  const db = loadDatabase();
  db.projects = db.projects.map((p) => (p.id === projectId ? updater(p) : p));
  saveDatabase(db);
}

export function submitGuestRsvpByInvoice(
  invoiceNumber: string,
  payload: {
    name: string;
    phone: string;
    category: GuestItem["category"];
    rsvpStatus: "Hadir" | "Tidak Hadir";
    pax: number;
    notes?: string;
  }
): { matchedExisting: boolean; coupleDisplay: string } {
  const db = loadDatabase();
  const project = db.projects.find(
    (p) => p.invoiceNumber.toUpperCase() === invoiceNumber.trim().toUpperCase()
  );
  if (!project) {
    throw new Error("Nomor Invoice acara tidak ditemukan.");
  }

  let matchedExisting = false;
  const nowStr = new Date().toISOString().slice(0, 10);
  const normalizedName = payload.name.trim().toLowerCase();

  const updatedGuests = project.guests.map((g) => {
    if (
      g.name.toLowerCase().includes(normalizedName) ||
      (payload.phone && g.phone.replace(/\D/g, "") === payload.phone.replace(/\D/g, ""))
    ) {
      matchedExisting = true;
      return {
        ...g,
        rsvpStatus: payload.rsvpStatus,
        pax: payload.rsvpStatus === "Hadir" ? payload.pax : 0,
        notes: payload.notes || g.notes,
        updatedAt: nowStr,
      };
    }
    return g;
  });

  if (!matchedExisting) {
    updatedGuests.unshift({
      id: `gst-${Date.now().toString(36)}`,
      name: payload.name.trim(),
      phone: payload.phone.trim(),
      category: payload.category,
      rsvpStatus: payload.rsvpStatus,
      pax: payload.rsvpStatus === "Hadir" ? payload.pax : 0,
      notes: payload.notes?.trim() || "RSVP Online",
      updatedAt: nowStr,
    });
  }

  db.projects = db.projects.map((p) =>
    p.id === project.id ? { ...p, guests: updatedGuests } : p
  );
  saveDatabase(db);
  return { matchedExisting, coupleDisplay: project.coupleDisplay };
}

export function getProjectReadiness(project: WeddingProject): number {
  return computeProjectReadiness(project.milestones, project.tasks);
}

// Re-export useful types for convenience
export type {
  ChecklistTask,
  DiscussionMessage,
  FAQItem,
  GuestItem,
  MilestoneStatus,
  MoodboardItem,
  PackageAddOn,
  PaymentTerm,
  PortfolioItem,
  ProjectVendor,
  RundownSlot,
  ScheduleEvent,
  SeatingTable,
  Testimonial,
  VendorPartner,
  WeddingPackage,
  BlogPost,
};
