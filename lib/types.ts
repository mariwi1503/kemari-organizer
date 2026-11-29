export type BookingStatus = "Baru" | "Follow-up" | "Dikonfirmasi" | "Dibatalkan";

export type MilestoneStatus = "Belum Mulai" | "Sedang Berjalan" | "Selesai";

export type TaskPIC = "Tim WO" | "Klien" | "Vendor";

export type BudgetCategory =
  | "Venue"
  | "Katering"
  | "Dekorasi"
  | "MUA"
  | "Dokumentasi"
  | "Jasa WO";

export type PaymentTermName = "Booking Fee" | "DP 1" | "DP 2" | "Pelunasan" | "Add-On";

export type PaymentStatus =
  | "Belum Bayar"
  | "Menunggu Verifikasi"
  | "Terverifikasi";

export type GuestCategory =
  | "Keluarga Inti"
  | "VIP"
  | "Rekan Kerja"
  | "Teman"
  | "Umum";

export type RsvpStatus = "Menunggu" | "Hadir" | "Tidak Hadir";

export type PortfolioTheme = "Adat" | "Modern" | "Outdoor";

export type VendorCategory =
  | "Venue"
  | "Katering"
  | "Dekorasi"
  | "MUA & Attire"
  | "Dokumentasi"
  | "Entertainment";

export interface WeddingPackage {
  id: string;
  name: string;
  slug: string;
  tagline: string;
  tier: "Day-Only" | "Intimate" | "All-In" | "Royal Signature";
  price: number;
  guestCapacity: string;
  crewCount: string;
  duration: string;
  featured: boolean;
  image: string;
  description: string;
  highlights: string[];
  deliverables: string[];
}

export interface PackageAddOn {
  id: string;
  name: string;
  price: number;
  unit: string;
  description: string;
}

export interface PortfolioItem {
  id: string;
  couple: string;
  title: string;
  theme: PortfolioTheme;
  venue: string;
  city: string;
  dateLabel: string;
  guestCount: number;
  coverImage: string;
  gallery: string[];
  story: string;
  highlights: string[];
}

export type VendorStatus = "Aktif" | "Non Aktif";

export interface VendorPartner {
  id: string;
  name: string;
  category: VendorCategory;
  city: string;
  priceStart: number;
  pricelistSummary: string;
  rating: number;
  picName: string;
  phone: string;
  image: string;
  description: string;
  status?: VendorStatus;
  isPriority?: boolean;
  visibleOnPublic?: boolean;
  performanceNote: string;
}

export interface Testimonial {
  id: string;
  couple: string;
  venue: string;
  packageUsed: string;
  dateLabel: string;
  quote: string;
  rating: number;
  image: string;
}

export interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category: string;
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  author: string;
  publishedAt: string;
  readTime: string;
  coverImage: string;
  content: string[];
}

export interface BookingInquiry {
  id: string;
  groomName: string;
  brideName: string;
  whatsapp: string;
  email: string;
  eventDate: string;
  city: string;
  venuePreference: string;
  estimatedGuests: number;
  packageId: string;
  packageName: string;
  notes: string;
  status: BookingStatus;
  createdAt: string;
  projectId?: string;
  invoiceNumber?: string;
}

export interface TimelineMilestone {
  id: string;
  phase: string; // e.g., "H-12 Bulan", "H-6 Bulan", "H-3 Bulan", "H-1 Bulan", "Hari-H"
  title: string;
  description: string;
  targetDate: string;
  status: MilestoneStatus;
}

export interface ChecklistTask {
  id: string;
  title: string;
  pic: TaskPIC;
  deadline: string;
  completed: boolean;
  phase: string;
}

export interface BudgetEntry {
  id: string;
  category: BudgetCategory;
  itemName: string;
  targetAmount: number;
  realizedAmount: number;
  notes: string;
}

export interface PaymentTerm {
  id: string;
  termName: PaymentTermName;
  description: string;
  dueDate: string;
  amount: number;
  status: PaymentStatus;
  proofFileName?: string;
  proofImageUrl?: string;
  uploadedAt?: string;
  verifiedAt?: string;
  receiptNumber?: string;
}

export interface GuestItem {
  id: string;
  name: string;
  phone: string;
  category: GuestCategory;
  rsvpStatus: RsvpStatus;
  pax: number;
  tableId?: string;
  notes?: string;
  updatedAt?: string;
}

export interface SeatingTable {
  id: string;
  name: string;
  capacity: number;
  zone: string;
}

export interface ProjectVendor {
  id: string;
  vendorId?: string;
  name: string;
  category: VendorCategory;
  picName: string;
  phone: string;
  dpStatus: "Belum DP" | "DP Terbayar" | "Lunas";
  contractValue: number;
  commissionAmount: number;
  techMeetingNotes: string;
}

export interface RundownSlot {
  id: string;
  timeRange: string;
  session: "Akad / Pemberkatan" | "Persiapan" | "Resepsi" | "After Party";
  activity: string;
  location: string;
  pic: string;
  notes: string;
}

export interface ProjectDocument {
  id: string;
  title: string;
  type: "Rundown Acara Final" | "Kontrak Kerja Sama" | "Layout Venue" | "Daftar Panitia Keluarga";
  updatedAt: string;
  summary: string;
  contentLines: string[];
}

export interface MoodboardComment {
  id: string;
  author: string;
  role: "Klien" | "Wedding Planner";
  text: string;
  createdAt: string;
}

export interface MoodboardItem {
  id: string;
  title: string;
  category: "Dekorasi" | "Busana" | "Makeup" | "Palet Warna";
  imageUrl: string;
  approved: boolean;
  comments: MoodboardComment[];
}

export interface DiscussionMessage {
  id: string;
  topic: string;
  senderName: string;
  senderRole: "Klien" | "Wedding Planner";
  message: string;
  createdAt: string;
}

export interface WeddingProject {
  id: string;
  invoiceNumber: string;
  pinHash: string;
  pinLastUpdated: string;
  status: "Confirmed" | "Completed";
  groomName: string;
  brideName: string;
  coupleDisplay: string;
  whatsapp: string;
  email: string;
  akadDate: string; // YYYY-MM-DD
  akadTime: string;
  receptionDate: string; // YYYY-MM-DD
  receptionTime: string;
  venueName: string;
  venueAddress: string;
  city: string;
  packageId: string;
  packageName: string;
  packagePrice: number;
  picPlanner: string;
  picPlannerPhone: string;
  operationalExpense: number;
  createdAt: string;
  milestones: TimelineMilestone[];
  tasks: ChecklistTask[];
  budgets: BudgetEntry[];
  payments: PaymentTerm[];
  guests: GuestItem[];
  tables: SeatingTable[];
  lockedVendors: ProjectVendor[];
  rundown: RundownSlot[];
  documents: ProjectDocument[];
  moodboard: MoodboardItem[];
  discussions: DiscussionMessage[];
}

export interface ScheduleEvent {
  id: string;
  title: string;
  type: "Hari-H" | "Technical Meeting" | "Fitting" | "Food Tasting" | "Survey Venue";
  date: string; // YYYY-MM-DD
  time: string;
  location: string;
  projectId?: string;
  coupleName?: string;
  notes: string;
}

export interface NotificationLog {
  id: string;
  channel: "WhatsApp" | "Email";
  recipient: string;
  subject: string;
  message: string;
  sentAt: string;
  status: "Terkirim" | "Terjadwal";
}

export interface KemariDatabase {
  version: number;
  bookings: BookingInquiry[];
  projects: WeddingProject[];
  packages: WeddingPackage[];
  addOns: PackageAddOn[];
  portfolio: PortfolioItem[];
  vendors: VendorPartner[];
  testimonials: Testimonial[];
  faqs: FAQItem[];
  blogPosts: BlogPost[];
  scheduleEvents: ScheduleEvent[];
  notifications: NotificationLog[];
}

export interface ClientSession {
  role: "client";
  projectId: string;
  invoiceNumber: string;
  coupleDisplay: string;
  loggedInAt: string;
  expiresAt: string;
}

export interface AdminSession {
  role: "admin";
  name: string;
  email: string;
  loggedInAt: string;
  expiresAt: string;
}
