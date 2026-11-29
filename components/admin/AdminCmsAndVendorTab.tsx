"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import {
  ArrowLeft,
  Bell,
  Eye,
  EyeOff,
  MapPin,
  Pencil,
  Phone,
  Plus,
  Search,
  Star,
  Trash2,
  User,
} from "lucide-react";
import { useKemariDatabase } from "@/lib/store";
import { UNSPLASH_IMAGES } from "@/lib/seed";
import { formatDateID, formatIDR } from "@/lib/format";
import { ModalDialog } from "@/components/ModalDialog";
import type {
  BlogPost,
  FAQItem,
  PortfolioItem,
  PortfolioTheme,
  Testimonial,
  VendorCategory,
  VendorPartner,
  VendorStatus,
  WeddingPackage,
} from "@/lib/types";

const VENDOR_CATEGORIES: VendorCategory[] = [
  "Venue",
  "Katering",
  "Dekorasi",
  "MUA & Attire",
  "Dokumentasi",
  "Entertainment",
];

const VENDOR_IMAGE_PRESETS = [
  { label: "Ballroom Hotel & Chandelier", url: UNSPLASH_IMAGES.ballroomChandelier },
  { label: "Courtyard & Garden Outdoor", url: UNSPLASH_IMAGES.outdoorGazebo },
  { label: "Dekorasi Floral & Lighting", url: UNSPLASH_IMAGES.floralLights },
  { label: "Rangkaian Bunga Meja", url: UNSPLASH_IMAGES.tableFlorals },
  { label: "Fine Dining & Katering", url: UNSPLASH_IMAGES.fineDining },
  { label: "Bridal, Kebaya & MUA", url: UNSPLASH_IMAGES.bridePortrait },
  { label: "Dokumentasi & Editorial", url: UNSPLASH_IMAGES.coupleBouquet },
  { label: "Entertainment & Resepsi", url: UNSPLASH_IMAGES.champagneToast },
] as const;

function getVendorStatus(v: VendorPartner): VendorStatus {
  return v.status ?? "Aktif";
}

function getVendorPriority(v: VendorPartner): boolean {
  return Boolean(v.isPriority);
}

function isVendorPublic(v: VendorPartner): boolean {
  return v.visibleOnPublic !== false && getVendorStatus(v) === "Aktif";
}

export function AdminVendorTab() {
  const { db, updateDb } = useKemariDatabase();

  // Selected Vendor Detail Page
  const [selectedVendorId, setSelectedVendorId] = useState<string | null>(null);

  // Filter & Search State
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<"Semua" | VendorCategory>(
    "Semua"
  );
  const [statusFilter, setStatusFilter] = useState<"Semua" | VendorStatus>(
    "Semua"
  );
  const [priorityFilter, setPriorityFilter] = useState<
    "Semua" | "Prioritas" | "Reguler"
  >("Semua");

  // Modal Form State (Add / Edit)
  const [vendorModalOpen, setVendorModalOpen] = useState(false);
  const [editingVendorId, setEditingVendorId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [category, setCategory] = useState<VendorCategory>("Dekorasi");
  const [city, setCity] = useState("Surabaya Barat");
  const [priceStart, setPriceStart] = useState(35000000);
  const [rating, setRating] = useState(4.9);
  const [picName, setPicName] = useState("");
  const [phone, setPhone] = useState("");
  const [pricelistSummary, setPricelistSummary] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<VendorStatus>("Aktif");
  const [isPriority, setIsPriority] = useState(false);
  const [visibleOnPublic, setVisibleOnPublic] = useState(true);
  const [image, setImage] = useState<string>(UNSPLASH_IMAGES.tableFlorals);
  const [performanceNote, setPerformanceNote] = useState("");

  // Delete Confirmation Modal
  const [deleteTarget, setDeleteTarget] = useState<VendorPartner | null>(null);

  const projectUsageMap = useMemo(() => {
    const map = new Map<string, string[]>();
    db.vendors.forEach((v) => {
      const matchedCouples = db.projects
        .filter((p) =>
          p.lockedVendors.some(
            (lv) =>
              lv.vendorId === v.id ||
              lv.name.trim().toLowerCase() === v.name.trim().toLowerCase()
          )
        )
        .map((p) => p.coupleDisplay);
      map.set(v.id, matchedCouples);
    });
    return map;
  }, [db.vendors, db.projects]);

  const vendorStats = useMemo(() => {
    const total = db.vendors.length;
    const priorityCount = db.vendors.filter((v) => getVendorPriority(v)).length;
    const activeCount = db.vendors.filter(
      (v) => getVendorStatus(v) === "Aktif"
    ).length;
    const publicCount = db.vendors.filter((v) => isVendorPublic(v)).length;
    const totalProjectSlots = db.projects.reduce(
      (sum, p) => sum + p.lockedVendors.length,
      0
    );
    const activeCatalogVendorsUsed = db.vendors.filter(
      (v) => (projectUsageMap.get(v.id)?.length ?? 0) > 0
    ).length;
    return {
      total,
      priorityCount,
      activeCount,
      inactiveCount: total - activeCount,
      publicCount,
      totalProjectSlots,
      activeCatalogVendorsUsed,
    };
  }, [db.vendors, db.projects, projectUsageMap]);

  const filteredVendors = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return db.vendors.filter((v) => {
      const catOk = categoryFilter === "Semua" || v.category === categoryFilter;
      const statusOk =
        statusFilter === "Semua" || getVendorStatus(v) === statusFilter;
      const prioOk =
        priorityFilter === "Semua" ||
        (priorityFilter === "Prioritas"
          ? getVendorPriority(v)
          : !getVendorPriority(v));
      const qOk =
        !q ||
        v.name.toLowerCase().includes(q) ||
        v.picName.toLowerCase().includes(q) ||
        v.city.toLowerCase().includes(q) ||
        v.phone.toLowerCase().includes(q) ||
        v.pricelistSummary.toLowerCase().includes(q);
      return catOk && statusOk && prioOk && qOk;
    });
  }, [db.vendors, searchQuery, categoryFilter, statusFilter, priorityFilter]);

  const openCreateModal = () => {
    setEditingVendorId(null);
    setName("");
    setCategory("Dekorasi");
    setCity("Surabaya Barat");
    setPriceStart(35000000);
    setRating(4.9);
    setPicName("");
    setPhone("");
    setPricelistSummary("");
    setDescription("");
    setStatus("Aktif");
    setIsPriority(false);
    setVisibleOnPublic(true);
    setImage(UNSPLASH_IMAGES.tableFlorals);
    setPerformanceNote("");
    setVendorModalOpen(true);
  };

  const openEditModal = (v: VendorPartner) => {
    setEditingVendorId(v.id);
    setName(v.name);
    setCategory(v.category);
    setCity(v.city);
    setPriceStart(v.priceStart);
    setRating(v.rating);
    setPicName(v.picName);
    setPhone(v.phone);
    setPricelistSummary(v.pricelistSummary);
    setDescription(v.description);
    setStatus(getVendorStatus(v));
    setIsPriority(getVendorPriority(v));
    setVisibleOnPublic(v.visibleOnPublic !== false);
    setImage(v.image);
    setPerformanceNote(v.performanceNote);
    setVendorModalOpen(true);
  };

  const handleSaveVendor = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!name.trim()) return;

    const cleanCity = city.trim() || "Surabaya";
    const cleanPrice = Number(priceStart) || 10000000;
    const cleanRating = Math.min(5, Math.max(1, Number(rating) || 4.9));
    const cleanSummary =
      pricelistSummary.trim() || `Mulai ${formatIDR(cleanPrice)}`;
    const cleanDesc =
      description.trim() || `Mitra vendor terkurasi Kemari di ${cleanCity}.`;
    const cleanNote = performanceNote.trim() || "Standar layanan baik.";

    if (editingVendorId) {
      updateDb((cur) => ({
        ...cur,
        vendors: cur.vendors.map((v) =>
          v.id === editingVendorId
            ? {
                ...v,
                name: name.trim(),
                category,
                city: cleanCity,
                priceStart: cleanPrice,
                pricelistSummary: cleanSummary,
                rating: cleanRating,
                picName: picName.trim() || "PIC Vendor",
                phone: phone.trim() || "0812-0000-0000",
                image,
                description: cleanDesc,
                status,
                isPriority,
                visibleOnPublic,
                performanceNote: cleanNote,
              }
            : v
        ),
      }));
    } else {
      const item: VendorPartner = {
        id: `vnd-${Date.now().toString(36)}`,
        name: name.trim(),
        category,
        city: cleanCity,
        priceStart: cleanPrice,
        pricelistSummary: cleanSummary,
        rating: cleanRating,
        picName: picName.trim() || "PIC Vendor",
        phone: phone.trim() || "0812-0000-0000",
        image,
        description: cleanDesc,
        status,
        isPriority,
        visibleOnPublic,
        performanceNote: cleanNote,
      };
      updateDb((cur) => ({ ...cur, vendors: [item, ...cur.vendors] }));
    }

    setVendorModalOpen(false);
    setEditingVendorId(null);
  };

  const toggleVendorStatus = (id: string) => {
    updateDb((cur) => ({
      ...cur,
      vendors: cur.vendors.map((v) =>
        v.id === id
          ? {
              ...v,
              status: getVendorStatus(v) === "Aktif" ? "Non Aktif" : "Aktif",
            }
          : v
      ),
    }));
  };

  const toggleVendorPriority = (id: string) => {
    updateDb((cur) => ({
      ...cur,
      vendors: cur.vendors.map((v) =>
        v.id === id ? { ...v, isPriority: !getVendorPriority(v) } : v
      ),
    }));
  };

  const togglePublicVisibility = (id: string) => {
    updateDb((cur) => ({
      ...cur,
      vendors: cur.vendors.map((v) =>
        v.id === id ? { ...v, visibleOnPublic: v.visibleOnPublic === false } : v
      ),
    }));
  };

  const selectedVendor = useMemo(
    () => db.vendors.find((v) => v.id === selectedVendorId) ?? null,
    [db.vendors, selectedVendorId]
  );

  const selectedVendorProjects = useMemo(() => {
    if (!selectedVendor) return [];
    const targetName = selectedVendor.name.trim().toLowerCase();
    return db.projects
      .map((project) => {
        const lockedVendor = project.lockedVendors.find(
          (lv) =>
            lv.vendorId === selectedVendor.id ||
            lv.name.trim().toLowerCase() === targetName
        );
        return lockedVendor ? { project, lockedVendor } : null;
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);
  }, [db.projects, selectedVendor]);

  const confirmDeleteVendor = () => {
    if (!deleteTarget) return;
    const deletedId = deleteTarget.id;
    updateDb((cur) => ({
      ...cur,
      vendors: cur.vendors.filter((v) => v.id !== deletedId),
    }));
    if (selectedVendorId === deletedId) {
      setSelectedVendorId(null);
    }
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-6">
      {selectedVendor ? (
        /* Halaman Detail Vendor */
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setSelectedVendorId(null)}
              className="inline-flex min-h-10 items-center gap-2 rounded-full border border-border-warm bg-white px-4 text-xs font-semibold text-espresso hover:border-gold"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Kembali ke Database Vendor
            </button>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => openEditModal(selectedVendor)}
                className="inline-flex min-h-10 items-center gap-2 rounded-full border border-gold/60 bg-white px-4 text-xs font-semibold text-espresso hover:bg-gold-dark hover:text-white hover:border-gold-dark"
              >
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                Edit Vendor
              </button>
              <button
                type="button"
                onClick={() => setDeleteTarget(selectedVendor)}
                className="inline-flex min-h-10 items-center gap-2 rounded-full border border-red-200 bg-white px-4 text-xs font-semibold text-crimson-lux hover:bg-red-50"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Hapus
              </button>
            </div>
          </div>

          {/* Kartu Profil Utama Vendor */}
          <div className="overflow-hidden rounded-2xl border border-border-warm bg-white">
            <div className="grid md:grid-cols-[280px_1fr]">
              <div className="relative min-h-56 bg-champagne">
                <Image
                  src={selectedVendor.image}
                  alt={selectedVendor.name}
                  fill
                  sizes="(max-width: 768px) 100vw, 280px"
                  className="object-cover"
                />
              </div>
              <div className="p-6 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="rounded-full bg-champagne px-3 py-0.5 font-semibold uppercase tracking-wider text-gold-dark">
                        {selectedVendor.category}
                      </span>
                      <span className="inline-flex items-center gap-1 text-espresso-soft">
                        <MapPin className="h-3.5 w-3.5 text-gold-dark" aria-hidden="true" />
                        {selectedVendor.city}
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono font-semibold text-espresso">
                        <Star className="h-3.5 w-3.5 fill-gold-dark text-gold-dark" aria-hidden="true" />
                        {selectedVendor.rating.toFixed(1)}
                      </span>
                    </div>
                    <h2 className="mt-2 font-serif text-3xl font-semibold text-espresso">
                      {selectedVendor.name}
                    </h2>
                  </div>

                  <div className="text-left sm:text-right">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                      Harga Mulai
                    </p>
                    <p className="font-mono text-2xl font-bold text-gold-dark">
                      {formatIDR(selectedVendor.priceStart)}
                    </p>
                  </div>
                </div>

                <p className="rounded-xl bg-ivory px-3.5 py-2 text-xs text-espresso-soft">
                  <strong>Ringkasan Pricelist:</strong> {selectedVendor.pricelistSummary}
                </p>

                <div className="flex flex-wrap items-center gap-3 border-t border-border-warm pt-4">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-semibold text-muted">Status:</span>
                    <button
                      type="button"
                      onClick={() => toggleVendorStatus(selectedVendor.id)}
                      aria-label={`Ubah status ${selectedVendor.name}`}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition ${
                        getVendorStatus(selectedVendor) === "Aktif"
                          ? "bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                          : "bg-red-50 text-crimson-lux hover:bg-red-100"
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          getVendorStatus(selectedVendor) === "Aktif"
                            ? "bg-emerald-600"
                            : "bg-crimson-lux"
                        }`}
                        aria-hidden="true"
                      />
                      {getVendorStatus(selectedVendor)}
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleVendorPriority(selectedVendor.id)}
                    aria-pressed={getVendorPriority(selectedVendor)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                      getVendorPriority(selectedVendor)
                        ? "bg-champagne text-espresso ring-1 ring-gold/50 hover:bg-champagne-deep"
                        : "border border-border-warm bg-ivory text-muted hover:text-espresso"
                    }`}
                  >
                    <Star
                      className={`h-3.5 w-3.5 ${
                        getVendorPriority(selectedVendor)
                          ? "fill-gold-dark text-gold-dark"
                          : "text-muted"
                      }`}
                      aria-hidden="true"
                    />
                    {getVendorPriority(selectedVendor)
                      ? "Vendor Prioritas"
                      : "Non-Prioritas"}
                  </button>

                  <button
                    type="button"
                    onClick={() => togglePublicVisibility(selectedVendor.id)}
                    disabled={getVendorStatus(selectedVendor) !== "Aktif"}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition disabled:opacity-50 ${
                      isVendorPublic(selectedVendor)
                        ? "bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                        : "bg-champagne text-espresso-soft hover:bg-champagne-deep"
                    }`}
                  >
                    {isVendorPublic(selectedVendor) ? (
                      <>
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        Tayang di Direktori Publik (/vendor)
                      </>
                    ) : (
                      <>
                        <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                        Internal WO Saja
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Detail Kontak, Deskripsi, & Performa */}
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-border-warm bg-white p-5 space-y-3">
              <h3 className="font-serif text-xl font-semibold text-espresso">
                Kontak PIC &amp; Deskripsi Katalog
              </h3>
              <div className="space-y-2 rounded-xl bg-ivory p-3.5 text-xs text-espresso-soft">
                <p className="flex items-center gap-2">
                  <User className="h-3.5 w-3.5 text-gold-dark" aria-hidden="true" />
                  <span>
                    PIC: <strong className="text-espresso">{selectedVendor.picName}</strong>
                  </span>
                </p>
                <p className="flex items-center gap-2">
                  <Phone className="h-3.5 w-3.5 text-gold-dark" aria-hidden="true" />
                  <span>
                    WhatsApp / Telepon:{" "}
                    <strong className="font-mono text-espresso">{selectedVendor.phone}</strong>
                  </span>
                </p>
              </div>
              <p className="text-sm leading-relaxed text-espresso-soft">
                {selectedVendor.description}
              </p>
            </div>

            <div className="rounded-2xl border border-border-warm bg-white p-5 space-y-3">
              <h3 className="font-serif text-xl font-semibold text-espresso">
                Catatan Performa Internal WO
              </h3>
              <p className="rounded-xl border border-border-warm bg-ivory/70 p-4 text-sm leading-relaxed text-espresso">
                {selectedVendor.performanceNote}
              </p>
              <p className="text-xs text-muted">
                Catatan ini bersifat internal untuk tim Planner Kemari dan tidak ditampilkan pada halaman publik <code>/vendor</code>.
              </p>
            </div>
          </div>

          {/* Daftar Proyek Klien yang Mengunci Vendor Ini */}
          <div className="rounded-2xl border border-border-warm bg-white p-6 space-y-4">
            <div>
              <h3 className="font-serif text-2xl font-semibold text-espresso">
                Proyek Aktif Terkait ({selectedVendorProjects.length})
              </h3>
              <p className="text-xs text-muted">
                Daftar kontrak dan status pembayaran vendor per proyek pengantin (dikelola melalui tab Proyek Klien).
              </p>
            </div>

            {selectedVendorProjects.length === 0 ? (
              <p className="rounded-xl border border-dashed border-border-warm bg-ivory/50 p-5 text-sm text-muted">
                Vendor ini belum dikunci pada proyek klien mana pun.
              </p>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {selectedVendorProjects.map(({ project, lockedVendor }) => (
                  <div
                    key={`${project.id}-${lockedVendor.id}`}
                    className="rounded-xl border border-border-warm bg-ivory/60 p-4 space-y-2.5 text-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="font-mono font-semibold text-gold-dark">
                          {project.invoiceNumber}
                        </span>
                        <h4 className="font-serif text-lg font-semibold text-espresso">
                          {project.coupleDisplay}
                        </h4>
                        <p className="text-muted">
                          Resepsi: {formatDateID(project.receptionDate)} • {project.venueName}
                        </p>
                      </div>
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-semibold ${
                          lockedVendor.dpStatus === "Lunas"
                            ? "bg-emerald-100 text-emerald-800"
                            : lockedVendor.dpStatus === "DP Terbayar"
                              ? "bg-champagne text-espresso"
                              : "bg-red-50 text-crimson-lux"
                        }`}
                      >
                        {lockedVendor.dpStatus}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-4 border-t border-border-warm/60 pt-2 text-espresso-soft">
                      <span>
                        Kontrak:{" "}
                        <strong className="font-mono text-espresso">
                          {formatIDR(lockedVendor.contractValue)}
                        </strong>
                      </span>
                      <span>
                        Komisi WO:{" "}
                        <strong className="font-mono text-emerald-700">
                          {formatIDR(lockedVendor.commissionAmount)}
                        </strong>
                      </span>
                    </div>
                    <p className="rounded-lg bg-white px-3 py-2 text-espresso-soft">
                      Catatan TM: {lockedVendor.techMeetingNotes}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        <>
          {/* KPI Ringkas Master Vendor */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-border-warm bg-white p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">
            Total Mitra Katalog
          </p>
          <p className="mt-2 font-mono text-2xl font-bold text-espresso">
            {vendorStats.total} Vendor
          </p>
          <p className="mt-1 text-xs text-gold-dark">
            {vendorStats.priorityCount} Vendor Prioritas (★)
          </p>
        </div>

        <div className="rounded-2xl border border-border-warm bg-white p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">
            Status &amp; Direktori Publik
          </p>
          <p className="mt-2 font-mono text-2xl font-bold text-emerald-700">
            {vendorStats.activeCount} Aktif
          </p>
          <p className="mt-1 text-xs text-espresso-soft">
            {vendorStats.publicCount} Tayang di /vendor • {vendorStats.inactiveCount} Non Aktif
          </p>
        </div>

        <div className="rounded-2xl border border-border-warm bg-white p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">
            Terkunci di Proyek Klien
          </p>
          <p className="mt-2 font-mono text-2xl font-bold text-espresso">
            {vendorStats.totalProjectSlots} Kontrak
          </p>
          <p className="mt-1 text-xs text-espresso-soft">
            Dari {vendorStats.activeCatalogVendorsUsed} vendor katalog aktif (kelola DP per proyek di tab Proyek Klien)
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-border-warm bg-white p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-espresso">
              Daftar Vendor Rekanan ({filteredVendors.length}
              {filteredVendors.length !== db.vendors.length
                ? ` dari ${db.vendors.length}`
                : ""}
              )
            </h2>
            <p className="text-xs text-muted">
              Master katalog mitra, status kemitraan, visibilitas website, dan keterlibatan proyek aktif.
            </p>
          </div>
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex min-h-10 items-center gap-2 rounded-full bg-gold-dark px-5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-gold-deep"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Tambah Vendor Baru
          </button>
        </div>

        {/* Search & Filters */}
        <div className="space-y-3 rounded-2xl border border-border-warm bg-ivory/60 p-4">
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
                aria-hidden="true"
              />
              <input
                type="search"
                aria-label="Cari vendor, PIC, nomor telepon, atau area"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari nama vendor, PIC, nomor WA, atau area Surabaya..."
                className="min-h-10 w-full rounded-xl border border-border-warm bg-white pl-10 pr-3 text-sm text-espresso placeholder:text-muted"
              />
            </div>
            <select
              aria-label="Filter status vendor"
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as "Semua" | VendorStatus)
              }
              className="min-h-10 rounded-xl border border-border-warm bg-white px-3 text-xs font-semibold text-espresso"
            >
              <option value="Semua">Semua Status</option>
              <option value="Aktif">Aktif</option>
              <option value="Non Aktif">Non Aktif</option>
            </select>
            <select
              aria-label="Filter prioritas vendor"
              value={priorityFilter}
              onChange={(e) =>
                setPriorityFilter(
                  e.target.value as "Semua" | "Prioritas" | "Reguler"
                )
              }
              className="min-h-10 rounded-xl border border-border-warm bg-white px-3 text-xs font-semibold text-espresso"
            >
              <option value="Semua">Semua Prioritas</option>
              <option value="Prioritas">Prioritas (★)</option>
              <option value="Reguler">Reguler</option>
            </select>
          </div>

          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter kategori vendor">
            {(["Semua", ...VENDOR_CATEGORIES] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                aria-pressed={categoryFilter === cat}
                className={`min-h-8 rounded-full px-3.5 text-xs font-semibold transition ${
                  categoryFilter === cat
                    ? "bg-gold-dark text-white"
                    : "border border-border-warm bg-white text-espresso-soft hover:border-gold"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {filteredVendors.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border-warm bg-ivory/40 p-8 text-center text-sm text-muted">
            Tidak ada vendor yang cocok dengan filter pencarian saat ini.
          </div>
        ) : (
          <div className="table-wrapper" tabIndex={0} role="region" aria-label="Tabel Database Vendor">
            <table className="responsive-data-table stack-mobile text-left text-sm">
              <thead>
                <tr className="border-b border-border-warm bg-ivory text-xs uppercase tracking-wider text-muted">
                  <th className="px-3 py-3">Nama Vendor</th>
                  <th className="px-3 py-3">Kategori</th>
                  <th className="px-3 py-3">Harga Mulai</th>
                  <th className="px-3 py-3">Status</th>
                  <th className="px-3 py-3 text-center">Prioritas</th>
                  <th className="px-3 py-3 text-center">Proyek Aktif</th>
                  <th className="px-3 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-warm/60">
                {filteredVendors.map((v) => {
                  const vendorStatus = getVendorStatus(v);
                  const priority = getVendorPriority(v);
                  const linkedCount = (projectUsageMap.get(v.id) ?? []).length;

                  return (
                    <tr
                      key={v.id}
                      onClick={() => setSelectedVendorId(v.id)}
                      className="cursor-pointer transition hover:bg-ivory/75"
                    >
                      <td data-label="Nama Vendor" className="px-3 py-3.5 font-medium text-espresso">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedVendorId(v.id);
                          }}
                          className="text-left font-medium text-espresso hover:text-gold-dark focus:outline-none focus:underline"
                        >
                          {v.name}
                        </button>
                      </td>
                      <td data-label="Kategori" className="px-3 py-3.5 text-xs font-semibold text-gold-dark">
                        {v.category}
                      </td>
                      <td data-label="Harga Mulai" className="px-3 py-3.5 font-mono text-xs font-semibold text-espresso">
                        {formatIDR(v.priceStart)}
                      </td>
                      <td
                        data-label="Status"
                        className="px-3 py-3.5"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleVendorStatus(v.id);
                          }}
                          aria-label={`Ubah status ${v.name}, saat ini ${vendorStatus}`}
                          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition ${
                            vendorStatus === "Aktif"
                              ? "bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                              : "bg-red-50 text-crimson-lux hover:bg-red-100"
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              vendorStatus === "Aktif"
                                ? "bg-emerald-600"
                                : "bg-crimson-lux"
                            }`}
                            aria-hidden="true"
                          />
                          {vendorStatus}
                        </button>
                      </td>
                      <td
                        data-label="Prioritas"
                        className="px-3 py-3.5 text-center"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleVendorPriority(v.id);
                          }}
                          aria-pressed={priority}
                          aria-label={
                            priority
                              ? `Hapus status prioritas ${v.name}`
                              : `Tandai ${v.name} sebagai vendor prioritas`
                          }
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg transition hover:bg-champagne"
                        >
                          <Star
                            className={`h-4 w-4 transition ${
                              priority
                                ? "fill-gold-dark text-gold-dark"
                                : "text-muted/50 hover:text-gold"
                            }`}
                            aria-hidden="true"
                          />
                        </button>
                      </td>
                      <td data-label="Proyek Aktif" className="px-3 py-3.5 text-center font-mono text-xs font-semibold text-espresso">
                        <span
                          className={`inline-flex min-w-7 items-center justify-center rounded-full px-2.5 py-0.5 ${
                            linkedCount > 0
                              ? "bg-champagne text-espresso"
                              : "bg-ivory text-muted"
                          }`}
                        >
                          {linkedCount}
                        </span>
                      </td>
                      <td
                        data-label="Aksi"
                        className="px-3 py-3.5 text-right"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              openEditModal(v);
                            }}
                            aria-label={`Edit ${v.name}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted hover:bg-champagne hover:text-espresso"
                          >
                            <Pencil className="h-4 w-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setDeleteTarget(v);
                            }}
                            aria-label={`Hapus ${v.name}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted hover:bg-red-50 hover:text-crimson-lux"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
        </>
      )}

      {/* Modal Tambah / Edit Vendor */}
      <ModalDialog
        open={vendorModalOpen}
        onClose={() => {
          setVendorModalOpen(false);
          setEditingVendorId(null);
        }}
        title={
          editingVendorId ? "Edit Data Mitra Vendor" : "Tambah Vendor Rekanan Baru"
        }
        subtitle="Kelola profil katalog, kontak PIC, visibilitas publik (/vendor), dan catatan performa internal."
        maxWidthClass="max-w-2xl"
      >
        <form onSubmit={handleSaveVendor} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="vnd-name" className="block text-sm font-medium text-espresso">
                Nama Vendor
              </label>
              <input
                id="vnd-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Nama Vendor"
                className="mt-1 min-h-11 w-full rounded-xl border border-border-warm bg-ivory px-3 text-sm"
              />
            </div>
            <div>
              <label htmlFor="vnd-cat" className="block text-sm font-medium text-espresso">
                Kategori
              </label>
              <select
                id="vnd-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value as VendorCategory)}
                className="mt-1 min-h-11 w-full rounded-xl border border-border-warm bg-ivory px-3 text-sm"
              >
                {VENDOR_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="vnd-city" className="block text-sm font-medium text-espresso">
                Area Surabaya
              </label>
              <input
                id="vnd-city"
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="mt-1 min-h-11 w-full rounded-xl border border-border-warm bg-ivory px-3 text-sm"
              />
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label htmlFor="vnd-price" className="block text-sm font-medium text-espresso">
                  Harga Mulai (IDR)
                </label>
                <input
                  id="vnd-price"
                  type="number"
                  min={0}
                  value={priceStart}
                  onChange={(e) => setPriceStart(Number(e.target.value))}
                  className="mt-1 min-h-11 w-full rounded-xl border border-border-warm bg-ivory px-3 font-mono text-sm"
                />
              </div>
              <div>
                <label htmlFor="vnd-rating" className="block text-sm font-medium text-espresso">
                  Rating
                </label>
                <input
                  id="vnd-rating"
                  type="number"
                  step="0.1"
                  min={1}
                  max={5}
                  value={rating}
                  onChange={(e) => setRating(Number(e.target.value))}
                  className="mt-1 min-h-11 w-full rounded-xl border border-border-warm bg-ivory px-3 font-mono text-sm"
                />
              </div>
            </div>
            <div>
              <label htmlFor="vnd-pic" className="block text-sm font-medium text-espresso">
                Nama PIC
              </label>
              <input
                id="vnd-pic"
                type="text"
                value={picName}
                onChange={(e) => setPicName(e.target.value)}
                className="mt-1 min-h-11 w-full rounded-xl border border-border-warm bg-ivory px-3 text-sm"
              />
            </div>
            <div>
              <label htmlFor="vnd-phone" className="block text-sm font-medium text-espresso">
                Telepon / WhatsApp
              </label>
              <input
                id="vnd-phone"
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="mt-1 min-h-11 w-full rounded-xl border border-border-warm bg-ivory px-3 text-sm"
              />
            </div>
            <div>
              <label htmlFor="vnd-status" className="block text-sm font-medium text-espresso">
                Status Vendor
              </label>
              <select
                id="vnd-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as VendorStatus)}
                className="mt-1 min-h-11 w-full rounded-xl border border-border-warm bg-ivory px-3 text-sm"
              >
                <option value="Aktif">Aktif</option>
                <option value="Non Aktif">Non Aktif</option>
              </select>
            </div>
            <div>
              <label htmlFor="vnd-image" className="block text-sm font-medium text-espresso">
                Tema Foto Direktori
              </label>
              <select
                id="vnd-image"
                value={image}
                onChange={(e) => setImage(e.target.value)}
                className="mt-1 min-h-11 w-full rounded-xl border border-border-warm bg-ivory px-3 text-sm"
              >
                {VENDOR_IMAGE_PRESETS.map((preset) => (
                  <option key={preset.url} value={preset.url}>
                    {preset.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-border-warm bg-ivory/70 px-3.5 py-2.5 text-sm text-espresso">
                <input
                  type="checkbox"
                  checked={isPriority}
                  onChange={(e) => setIsPriority(e.target.checked)}
                  className="accent-gold-dark"
                />
                <Star
                  className={`h-4 w-4 ${
                    isPriority ? "fill-gold-dark text-gold-dark" : "text-muted"
                  }`}
                  aria-hidden="true"
                />
                <span>Tandai sebagai Vendor Prioritas Kemari</span>
              </label>
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="vnd-summary" className="block text-sm font-medium text-espresso">
                Ringkasan Pricelist
              </label>
              <input
                id="vnd-summary"
                type="text"
                value={pricelistSummary}
                onChange={(e) => setPricelistSummary(e.target.value)}
                placeholder="Misal: Paket 500 pax mulai Rp 65 Juta"
                className="mt-1 min-h-11 w-full rounded-xl border border-border-warm bg-ivory px-3 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="vnd-desc" className="block text-sm font-medium text-espresso">
                Deskripsi Publik (Tampil di /vendor)
              </label>
              <textarea
                id="vnd-desc"
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Keunggulan vendor, gaya estetika, atau standar layanan..."
                className="mt-1 w-full rounded-xl border border-border-warm bg-ivory p-3 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="vnd-note" className="block text-sm font-medium text-espresso">
                Catatan Performa Internal
              </label>
              <input
                id="vnd-note"
                type="text"
                value={performanceNote}
                onChange={(e) => setPerformanceNote(e.target.value)}
                className="mt-1 min-h-11 w-full rounded-xl border border-border-warm bg-ivory px-3 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-border-warm bg-ivory/70 px-3.5 py-2.5 text-sm text-espresso">
                <input
                  type="checkbox"
                  checked={visibleOnPublic}
                  onChange={(e) => setVisibleOnPublic(e.target.checked)}
                  className="accent-gold-dark"
                />
                <span>
                  Tampilkan di direktori publik <code>/vendor</code> (jika tidak dicentang, vendor hanya disimpan untuk kontak internal WO)
                </span>
              </label>
            </div>
          </div>
          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => {
                setVendorModalOpen(false);
                setEditingVendorId(null);
              }}
              className="rounded-full border border-border-warm px-5 py-2 text-xs font-semibold text-espresso-soft"
            >
              Batal
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-full bg-gold-dark px-5 py-2 text-xs font-semibold uppercase tracking-wider text-white hover:bg-gold-deep"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              {editingVendorId ? "Simpan Perubahan" : "Simpan Vendor"}
            </button>
          </div>
        </form>
      </ModalDialog>

      {/* Modal Konfirmasi Hapus Vendor */}
      <ModalDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Hapus Vendor dari Katalog?"
        subtitle={deleteTarget?.name}
        maxWidthClass="max-w-md"
      >
        <div className="space-y-4 text-sm text-espresso-soft">
          <p>
            Vendor <strong>{deleteTarget?.name}</strong> akan dihapus dari daftar katalog Database Vendor dan tidak lagi tampil di halaman publik <code>/vendor</code>.
          </p>
          {deleteTarget && (projectUsageMap.get(deleteTarget.id)?.length ?? 0) > 0 && (
            <p className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
              Vendor ini sedang terkunci pada proyek:{" "}
              <strong>{projectUsageMap.get(deleteTarget.id)?.join(", ")}</strong>. Catatan kontrak di masing-masing proyek klien tetap aman tersimpan.
            </p>
          )}
          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setDeleteTarget(null)}
              className="rounded-full border border-border-warm px-5 py-2 text-xs font-semibold text-espresso-soft"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={confirmDeleteVendor}
              className="inline-flex items-center gap-1.5 rounded-full bg-crimson-lux px-5 py-2 text-xs font-semibold uppercase tracking-wider text-white hover:opacity-90"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Ya, Hapus Vendor
            </button>
          </div>
        </div>
      </ModalDialog>
    </div>
  );
}

export function AdminCmsTab() {
  const { db, updateDb } = useKemariDatabase();
  const [cmsSection, setCmsSection] = useState<
    "paket" | "portofolio" | "testimoni" | "faq" | "blog" | "notifikasi"
  >("paket");

  // Package quick add
  const [pkgName, setPkgName] = useState("");
  const [pkgPrice, setPkgPrice] = useState(55000000);
  const [pkgDesc, setPkgDesc] = useState("");

  // Portfolio quick add
  const [portCouple, setPortCouple] = useState("");
  const [portVenue, setPortVenue] = useState("Shangri-La Hotel Surabaya");
  const [portTheme, setPortTheme] = useState<PortfolioTheme>("Modern");

  // Testimonial quick add
  const [testCouple, setTestCouple] = useState("");
  const [testVenue, setTestVenue] = useState("The Westin Surabaya");
  const [testQuote, setTestQuote] = useState("");

  // FAQ quick add
  const [faqQ, setFaqQ] = useState("");
  const [faqA, setFaqA] = useState("");

  // Blog quick add
  const [blogTitle, setBlogTitle] = useState("");
  const [blogExcerpt, setBlogExcerpt] = useState("");

  const [cmsModalOpen, setCmsModalOpen] = useState(false);

  const addPackage = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!pkgName.trim()) return;
    const newPkg: WeddingPackage = {
      id: `pkg-${Date.now().toString(36)}`,
      name: pkgName.trim(),
      slug: pkgName.trim().toLowerCase().replace(/\s+/g, "-"),
      tagline: "Paket Eksklusif Kemari Surabaya",
      tier: "Intimate",
      price: Number(pkgPrice) || 50000000,
      guestCapacity: "100 – 300 Tamu",
      crewCount: "10 Crew + Lead Planner",
      duration: "Pendampingan 6 Bulan",
      featured: false,
      image: UNSPLASH_IMAGES.tableFlorals,
      description: pkgDesc.trim() || "Layanan perencanaan pernikahan penuh di Surabaya.",
      highlights: ["Kurasi konsep & moodboard", "Koordinasi penuh Hari-H"],
      deliverables: ["10 Crew Kemari", "Akses Dashboard Klien"],
    };
    updateDb((cur) => ({ ...cur, packages: [...cur.packages, newPkg] }));
    setPkgName("");
    setPkgDesc("");
    setCmsModalOpen(false);
  };

  const addPortfolio = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!portCouple.trim()) return;
    const item: PortfolioItem = {
      id: `port-${Date.now().toString(36)}`,
      couple: portCouple.trim(),
      title: `Selebrasi ${portTheme} di ${portVenue}`,
      theme: portTheme,
      venue: portVenue,
      city: "Surabaya",
      dateLabel: "November 2026",
      guestCount: 400,
      coverImage: UNSPLASH_IMAGES.coupleChandelier,
      gallery: [UNSPLASH_IMAGES.coupleChandelier, UNSPLASH_IMAGES.ballroomDinner],
      story: "Perayaan penuh kehangatan yang dikurasi langsung oleh tim Kemari Surabaya.",
      highlights: ["Koordinasi 12 Crew", "Layout & Lighting Bespoke"],
    };
    updateDb((cur) => ({ ...cur, portfolio: [item, ...cur.portfolio] }));
    setPortCouple("");
    setCmsModalOpen(false);
  };

  const addTestimonial = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!testCouple.trim() || !testQuote.trim()) return;
    const item: Testimonial = {
      id: `test-${Date.now().toString(36)}`,
      couple: testCouple.trim(),
      venue: testVenue,
      packageUsed: "All-In Luxury Surabaya",
      dateLabel: "2026",
      quote: testQuote.trim(),
      rating: 5,
      image: UNSPLASH_IMAGES.coupleBouquet,
    };
    updateDb((cur) => ({ ...cur, testimonials: [item, ...cur.testimonials] }));
    setTestCouple("");
    setTestQuote("");
    setCmsModalOpen(false);
  };

  const addFaq = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!faqQ.trim() || !faqA.trim()) return;
    const item: FAQItem = {
      id: `faq-${Date.now().toString(36)}`,
      category: "Umum",
      question: faqQ.trim(),
      answer: faqA.trim(),
    };
    updateDb((cur) => ({ ...cur, faqs: [...cur.faqs, item] }));
    setFaqQ("");
    setFaqA("");
    setCmsModalOpen(false);
  };

  const addBlog = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!blogTitle.trim()) return;
    const slug = blogTitle
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const item: BlogPost = {
      id: `blog-${Date.now().toString(36)}`,
      slug: `${slug}-${Date.now().toString(36)}`,
      title: blogTitle.trim(),
      excerpt: blogExcerpt.trim() || "Tips persiapan pernikahan dari planner Kemari Surabaya.",
      category: "Planning Tips",
      author: "Tim Editorial Kemari",
      publishedAt: new Date().toISOString().slice(0, 10),
      readTime: "4 menit baca",
      coverImage: UNSPLASH_IMAGES.floralLights,
      content: [
        blogExcerpt.trim() ||
          "Persiapan pernikahan yang tenang selalu berawal dari perencanaan timeline dan anggaran yang realistis.",
        "Hubungi tim Kemari Wedding Organizer Surabaya untuk pendampingan penuh.",
      ],
    };
    updateDb((cur) => ({ ...cur, blogPosts: [item, ...cur.blogPosts] }));
    setBlogTitle("");
    setBlogExcerpt("");
    setCmsModalOpen(false);
  };

  const sendReminderNow = () => {
    const project = db.projects[0];
    if (!project) return;
    updateDb((cur) => ({
      ...cur,
      notifications: [
        {
          id: `ntf-${Date.now().toString(36)}`,
          channel: "WhatsApp",
          recipient: `${project.coupleDisplay} (${project.whatsapp})`,
          subject: "Pengingat Jadwal & Termin Otomatis",
          message: `Halo ${project.coupleDisplay}, mengingatkan agenda persiapan terdekat bersama Kemari WO.`,
          sentAt: new Date().toLocaleString("id-ID"),
          status: "Terkirim",
        },
        ...cur.notifications,
      ],
    }));
  };

  const cmsActionLabels: Record<
    Exclude<typeof cmsSection, "notifikasi">,
    string
  > = {
    paket: "Tambah Paket Layanan",
    portofolio: "Tambah Portofolio",
    testimoni: "Tambah Testimoni",
    faq: "Tambah FAQ",
    blog: "Terbitkan Artikel",
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {[
            { id: "paket", label: `Paket (${db.packages.length})` },
            { id: "portofolio", label: `Portofolio (${db.portfolio.length})` },
            { id: "testimoni", label: `Testimoni (${db.testimonials.length})` },
            { id: "faq", label: `FAQ (${db.faqs.length})` },
            { id: "blog", label: `Blog (${db.blogPosts.length})` },
            { id: "notifikasi", label: `Notifikasi (${db.notifications.length})` },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setCmsSection(item.id as typeof cmsSection)}
              className={`min-h-10 rounded-full px-4 text-xs font-semibold uppercase tracking-wider ${
                cmsSection === item.id
                  ? "bg-gold-dark text-white"
                  : "border border-border-warm bg-white text-espresso-soft"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {cmsSection !== "notifikasi" && (
          <button
            type="button"
            onClick={() => setCmsModalOpen(true)}
            className="inline-flex min-h-10 items-center gap-2 rounded-full bg-gold-dark px-5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-gold-deep"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            {cmsActionLabels[cmsSection]}
          </button>
        )}
      </div>

      {cmsSection === "paket" && (
        <div className="grid gap-3 md:grid-cols-2">
          {db.packages.map((p) => (
            <div key={p.id} className="flex items-center justify-between rounded-xl border border-border-warm bg-white p-4">
              <div>
                <p className="font-serif text-lg font-semibold text-espresso">{p.name}</p>
                <p className="font-mono text-xs text-gold-dark">{formatIDR(p.price)}</p>
              </div>
              <button
                type="button"
                onClick={() =>
                  updateDb((c) => ({
                    ...c,
                    packages: c.packages.filter((x) => x.id !== p.id),
                  }))
                }
                aria-label={`Hapus paket ${p.name}`}
                className="rounded-lg p-2 text-muted hover:text-crimson-lux"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      )}

      {cmsSection === "portofolio" && (
        <div className="grid gap-3 md:grid-cols-2">
          {db.portfolio.map((p) => (
            <div key={p.id} className="flex items-center justify-between rounded-xl border border-border-warm bg-white p-4">
              <div>
                <p className="font-serif text-lg font-semibold text-espresso">{p.couple}</p>
                <p className="text-xs text-muted">{p.venue} • {p.theme}</p>
              </div>
              <button
                type="button"
                onClick={() =>
                  updateDb((c) => ({
                    ...c,
                    portfolio: c.portfolio.filter((x) => x.id !== p.id),
                  }))
                }
                aria-label={`Hapus portofolio ${p.couple}`}
                className="rounded-lg p-2 text-muted hover:text-crimson-lux"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      )}

      {cmsSection === "testimoni" && (
        <div className="space-y-2.5">
          {db.testimonials.map((t) => (
            <div key={t.id} className="flex items-start justify-between gap-4 rounded-xl border border-border-warm bg-white p-4">
              <div>
                <p className="font-semibold text-sm text-espresso">{t.couple} — {t.venue}</p>
                <p className="mt-1 text-xs italic text-espresso-soft">&ldquo;{t.quote}&rdquo;</p>
              </div>
              <button
                type="button"
                onClick={() =>
                  updateDb((c) => ({
                    ...c,
                    testimonials: c.testimonials.filter((x) => x.id !== t.id),
                  }))
                }
                aria-label={`Hapus testimoni ${t.couple}`}
                className="rounded-lg p-2 text-muted hover:text-crimson-lux"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      )}

      {cmsSection === "faq" && (
        <div className="space-y-2.5">
          {db.faqs.map((f) => (
            <div key={f.id} className="flex items-start justify-between gap-4 rounded-xl border border-border-warm bg-white p-4">
              <div>
                <p className="font-semibold text-sm text-espresso">{f.question}</p>
                <p className="mt-1 text-xs text-espresso-soft">{f.answer}</p>
              </div>
              <button
                type="button"
                onClick={() =>
                  updateDb((c) => ({
                    ...c,
                    faqs: c.faqs.filter((x) => x.id !== f.id),
                  }))
                }
                aria-label={`Hapus FAQ ${f.question}`}
                className="rounded-lg p-2 text-muted hover:text-crimson-lux"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      )}

      {cmsSection === "blog" && (
        <div className="space-y-2.5">
          {db.blogPosts.map((b) => (
            <div key={b.id} className="flex items-center justify-between gap-4 rounded-xl border border-border-warm bg-white p-4">
              <div>
                <p className="font-semibold text-sm text-espresso">{b.title}</p>
                <p className="text-xs text-muted">{b.category} • {b.publishedAt}</p>
              </div>
              <button
                type="button"
                onClick={() =>
                  updateDb((c) => ({
                    ...c,
                    blogPosts: c.blogPosts.filter((x) => x.id !== b.id),
                  }))
                }
                aria-label={`Hapus artikel ${b.title}`}
                className="rounded-lg p-2 text-muted hover:text-crimson-lux"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      )}

      {cmsSection === "notifikasi" && (
        <div className="rounded-2xl border border-border-warm bg-white p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Bell className="h-5 w-5 text-gold-dark" aria-hidden="true" />
              <h2 className="font-serif text-xl font-semibold text-espresso">
                Log Pengingat Otomatis (WhatsApp &amp; Email)
              </h2>
            </div>
            <button
              type="button"
              onClick={sendReminderNow}
              className="rounded-full bg-gold-dark px-4 py-2 text-xs font-semibold text-white hover:bg-gold-deep"
            >
              Simulasikan Pengiriman Pengingat
            </button>
          </div>
          <div className="space-y-2.5">
            {db.notifications.map((n) => (
              <div key={n.id} className="rounded-xl border border-border-warm bg-ivory p-4 text-xs space-y-1">
                <div className="flex justify-between font-semibold text-espresso">
                  <span>[{n.channel}] {n.subject} — {n.recipient}</span>
                  <span className="text-emerald-800">{n.status}</span>
                </div>
                <p className="text-espresso-soft">{n.message}</p>
                <p className="text-muted">{n.sentAt}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {cmsSection !== "notifikasi" && (
        <ModalDialog
          open={cmsModalOpen}
          onClose={() => setCmsModalOpen(false)}
          title={cmsActionLabels[cmsSection]}
          subtitle="Konten baru akan langsung tampil di halaman publik Kemari Wedding Organizer."
          maxWidthClass="max-w-lg"
        >
          {cmsSection === "paket" && (
            <form onSubmit={addPackage} className="space-y-4">
              <div>
                <label htmlFor="cms-pkg-name" className="block text-sm font-medium text-espresso">
                  Nama Paket Baru
                </label>
                <input
                  id="cms-pkg-name"
                  type="text"
                  required
                  value={pkgName}
                  onChange={(e) => setPkgName(e.target.value)}
                  className="mt-1 min-h-11 w-full rounded-xl border border-border-warm bg-ivory px-3 text-sm"
                />
              </div>
              <div>
                <label htmlFor="cms-pkg-price" className="block text-sm font-medium text-espresso">
                  Harga Paket (IDR)
                </label>
                <input
                  id="cms-pkg-price"
                  type="number"
                  value={pkgPrice}
                  onChange={(e) => setPkgPrice(Number(e.target.value))}
                  className="mt-1 min-h-11 w-full rounded-xl border border-border-warm bg-ivory px-3 font-mono text-sm"
                />
              </div>
              <div>
                <label htmlFor="cms-pkg-desc" className="block text-sm font-medium text-espresso">
                  Deskripsi Singkat
                </label>
                <textarea
                  id="cms-pkg-desc"
                  rows={3}
                  value={pkgDesc}
                  onChange={(e) => setPkgDesc(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-border-warm bg-ivory p-3 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCmsModalOpen(false)}
                  className="rounded-full border border-border-warm px-5 py-2 text-xs font-semibold text-espresso-soft"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-full bg-gold-dark px-5 py-2 text-xs font-semibold uppercase tracking-wider text-white hover:bg-gold-deep"
                >
                  Simpan Paket
                </button>
              </div>
            </form>
          )}

          {cmsSection === "portofolio" && (
            <form onSubmit={addPortfolio} className="space-y-4">
              <div>
                <label htmlFor="cms-port-couple" className="block text-sm font-medium text-espresso">
                  Nama Pasangan
                </label>
                <input
                  id="cms-port-couple"
                  type="text"
                  required
                  value={portCouple}
                  onChange={(e) => setPortCouple(e.target.value)}
                  placeholder="Contoh: Ardi & Bella"
                  className="mt-1 min-h-11 w-full rounded-xl border border-border-warm bg-ivory px-3 text-sm"
                />
              </div>
              <div>
                <label htmlFor="cms-port-venue" className="block text-sm font-medium text-espresso">
                  Venue Surabaya
                </label>
                <input
                  id="cms-port-venue"
                  type="text"
                  value={portVenue}
                  onChange={(e) => setPortVenue(e.target.value)}
                  className="mt-1 min-h-11 w-full rounded-xl border border-border-warm bg-ivory px-3 text-sm"
                />
              </div>
              <div>
                <label htmlFor="cms-port-theme" className="block text-sm font-medium text-espresso">
                  Tema Acara
                </label>
                <select
                  id="cms-port-theme"
                  value={portTheme}
                  onChange={(e) => setPortTheme(e.target.value as PortfolioTheme)}
                  className="mt-1 min-h-11 w-full rounded-xl border border-border-warm bg-ivory px-3 text-sm"
                >
                  <option value="Adat">Adat</option>
                  <option value="Modern">Modern</option>
                  <option value="Outdoor">Outdoor</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCmsModalOpen(false)}
                  className="rounded-full border border-border-warm px-5 py-2 text-xs font-semibold text-espresso-soft"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-full bg-gold-dark px-5 py-2 text-xs font-semibold uppercase tracking-wider text-white hover:bg-gold-deep"
                >
                  Simpan Portofolio
                </button>
              </div>
            </form>
          )}

          {cmsSection === "testimoni" && (
            <form onSubmit={addTestimonial} className="space-y-4">
              <div>
                <label htmlFor="cms-test-couple" className="block text-sm font-medium text-espresso">
                  Nama Pasangan
                </label>
                <input
                  id="cms-test-couple"
                  type="text"
                  required
                  value={testCouple}
                  onChange={(e) => setTestCouple(e.target.value)}
                  className="mt-1 min-h-11 w-full rounded-xl border border-border-warm bg-ivory px-3 text-sm"
                />
              </div>
              <div>
                <label htmlFor="cms-test-venue" className="block text-sm font-medium text-espresso">
                  Venue Surabaya
                </label>
                <input
                  id="cms-test-venue"
                  type="text"
                  value={testVenue}
                  onChange={(e) => setTestVenue(e.target.value)}
                  className="mt-1 min-h-11 w-full rounded-xl border border-border-warm bg-ivory px-3 text-sm"
                />
              </div>
              <div>
                <label htmlFor="cms-test-quote" className="block text-sm font-medium text-espresso">
                  Kutipan Ulasan
                </label>
                <textarea
                  id="cms-test-quote"
                  rows={3}
                  required
                  value={testQuote}
                  onChange={(e) => setTestQuote(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-border-warm bg-ivory p-3 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCmsModalOpen(false)}
                  className="rounded-full border border-border-warm px-5 py-2 text-xs font-semibold text-espresso-soft"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-full bg-gold-dark px-5 py-2 text-xs font-semibold uppercase tracking-wider text-white hover:bg-gold-deep"
                >
                  Simpan Testimoni
                </button>
              </div>
            </form>
          )}

          {cmsSection === "faq" && (
            <form onSubmit={addFaq} className="space-y-4">
              <div>
                <label htmlFor="cms-faq-q" className="block text-sm font-medium text-espresso">
                  Pertanyaan FAQ
                </label>
                <input
                  id="cms-faq-q"
                  type="text"
                  required
                  value={faqQ}
                  onChange={(e) => setFaqQ(e.target.value)}
                  className="mt-1 min-h-11 w-full rounded-xl border border-border-warm bg-ivory px-3 text-sm"
                />
              </div>
              <div>
                <label htmlFor="cms-faq-a" className="block text-sm font-medium text-espresso">
                  Jawaban
                </label>
                <textarea
                  id="cms-faq-a"
                  rows={3}
                  required
                  value={faqA}
                  onChange={(e) => setFaqA(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-border-warm bg-ivory p-3 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCmsModalOpen(false)}
                  className="rounded-full border border-border-warm px-5 py-2 text-xs font-semibold text-espresso-soft"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-full bg-gold-dark px-5 py-2 text-xs font-semibold uppercase tracking-wider text-white hover:bg-gold-deep"
                >
                  Simpan FAQ
                </button>
              </div>
            </form>
          )}

          {cmsSection === "blog" && (
            <form onSubmit={addBlog} className="space-y-4">
              <div>
                <label htmlFor="cms-blog-title" className="block text-sm font-medium text-espresso">
                  Judul Artikel Baru
                </label>
                <input
                  id="cms-blog-title"
                  type="text"
                  required
                  value={blogTitle}
                  onChange={(e) => setBlogTitle(e.target.value)}
                  className="mt-1 min-h-11 w-full rounded-xl border border-border-warm bg-ivory px-3 text-sm"
                />
              </div>
              <div>
                <label htmlFor="cms-blog-excerpt" className="block text-sm font-medium text-espresso">
                  Ringkasan Artikel
                </label>
                <textarea
                  id="cms-blog-excerpt"
                  rows={3}
                  value={blogExcerpt}
                  onChange={(e) => setBlogExcerpt(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-border-warm bg-ivory p-3 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCmsModalOpen(false)}
                  className="rounded-full border border-border-warm px-5 py-2 text-xs font-semibold text-espresso-soft"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-full bg-gold-dark px-5 py-2 text-xs font-semibold uppercase tracking-wider text-white hover:bg-gold-deep"
                >
                  Terbitkan Artikel
                </button>
              </div>
            </form>
          )}
        </ModalDialog>
      )}
    </div>
  );
}
