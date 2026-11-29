"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Plus,
  Trash2,
  Upload,
  Users,
} from "lucide-react";
import { mutateProject } from "@/lib/store";
import type {
  GuestCategory,
  GuestItem,
  SeatingTable,
  WeddingProject,
} from "@/lib/types";

const CATEGORIES: GuestCategory[] = [
  "Keluarga Inti",
  "VIP",
  "Rekan Kerja",
  "Teman",
  "Umum",
];

export function ClientGuestSeatingTab({ project }: { project: WeddingProject }) {
  const [catFilter, setCatFilter] = useState<"Semua" | GuestCategory>("Semua");
  const [copiedRsvp, setCopiedRsvp] = useState(false);

  // Manual Guest Form
  const [guestName, setGuestName] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [guestCategory, setGuestCategory] = useState<GuestCategory>("VIP");
  const [guestPax, setGuestPax] = useState(2);

  // New Seating Table Form
  const [tableName, setTableName] = useState("");
  const [tableCap, setTableCap] = useState(10);
  const [tableZone, setTableZone] = useState("Front Stage");

  const [importNotice, setImportNotice] = useState("");

  const rsvpUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/rsvp?inv=${encodeURIComponent(project.invoiceNumber)}`
      : `/rsvp?inv=${encodeURIComponent(project.invoiceNumber)}`;

  const summary = useMemo(() => {
    const attendingPax = project.guests
      .filter((g) => g.rsvpStatus === "Hadir")
      .reduce((s, g) => s + g.pax, 0);
    const attendingCount = project.guests.filter(
      (g) => g.rsvpStatus === "Hadir"
    ).length;
    const pendingCount = project.guests.filter(
      (g) => g.rsvpStatus === "Menunggu"
    ).length;
    const declinedCount = project.guests.filter(
      (g) => g.rsvpStatus === "Tidak Hadir"
    ).length;
    return { attendingPax, attendingCount, pendingCount, declinedCount };
  }, [project.guests]);

  const filteredGuests = useMemo(() => {
    if (catFilter === "Semua") return project.guests;
    return project.guests.filter((g) => g.category === catFilter);
  }, [project.guests, catFilter]);

  const handleCopyRsvp = async () => {
    try {
      await navigator.clipboard.writeText(rsvpUrl);
      setCopiedRsvp(true);
      setTimeout(() => setCopiedRsvp(false), 2000);
    } catch {
      // Ignore
    }
  };

  const handleAddGuest = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!guestName.trim()) return;
    const newGuest: GuestItem = {
      id: `gst-${Date.now().toString(36)}`,
      name: guestName.trim(),
      phone: guestPhone.trim(),
      category: guestCategory,
      rsvpStatus: "Menunggu",
      pax: Number(guestPax) || 1,
    };
    mutateProject(project.id, (p) => ({
      ...p,
      guests: [newGuest, ...p.guests],
    }));
    setGuestName("");
    setGuestPhone("");
  };

  const handleCsvUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || "");
      const lines = text
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);
      const imported: GuestItem[] = [];
      lines.forEach((line, idx) => {
        if (idx === 0 && line.toLowerCase().includes("nama")) return; // Skip header
        const cols = line.split(/[;,]/).map((c) => c.trim().replace(/^"|"$/g, ""));
        if (!cols[0]) return;
        const catCandidate = (cols[2] || "Umum") as GuestCategory;
        const validCat = CATEGORIES.includes(catCandidate) ? catCandidate : "Umum";
        imported.push({
          id: `gst-csv-${Date.now().toString(36)}-${idx}`,
          name: cols[0],
          phone: cols[1] || "",
          category: validCat,
          rsvpStatus: "Menunggu",
          pax: Number(cols[3]) || 1,
        });
      });

      if (imported.length > 0) {
        mutateProject(project.id, (p) => ({
          ...p,
          guests: [...imported, ...p.guests],
        }));
        setImportNotice(`Berhasil mengimpor ${imported.length} tamu dari ${file.name}.`);
      } else {
        setImportNotice("Format CSV kosong atau tidak terbaca. Gunakan format: Nama,WhatsApp,Kategori,Pax.");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const handleDownloadSampleCsv = () => {
    const csv = [
      "Nama,WhatsApp,Kategori,Pax",
      "Bapak Surya Wijaya & Ibu,081234001122,VIP,2",
      "dr. Nadia Kusuma,081355667788,Rekan Kerja,1",
      "Keluarga Besar Santoso,081131009988,Keluarga Inti,4",
    ].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "template-tamu-kemari.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportSeatingCsv = () => {
    const rows = ["Meja,Zona,Nama Tamu,Kategori,Status RSVP,Pax"];
    project.tables.forEach((t) => {
      const assigned = project.guests.filter((g) => g.tableId === t.id);
      if (assigned.length === 0) {
        rows.push(`"${t.name}","${t.zone}",(Kosong),-,Menunggu,0`);
      } else {
        assigned.forEach((g) => {
          rows.push(
            `"${t.name}","${t.zone}","${g.name}","${g.category}","${g.rsvpStatus}",${g.pax}`
          );
        });
      }
    });
    const blob = new Blob([rows.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `seating-chart-${project.invoiceNumber}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleAddTable = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!tableName.trim()) return;
    const newTable: SeatingTable = {
      id: `tbl-${Date.now().toString(36)}`,
      name: tableName.trim(),
      capacity: Number(tableCap) || 10,
      zone: tableZone.trim() || "Ballroom",
    };
    mutateProject(project.id, (p) => ({
      ...p,
      tables: [...p.tables, newTable],
    }));
    setTableName("");
  };

  const assignGuestTable = (guestId: string, tableId: string) => {
    mutateProject(project.id, (p) => ({
      ...p,
      guests: p.guests.map((g) =>
        g.id === guestId ? { ...g, tableId: tableId || undefined } : g
      ),
    }));
  };

  const updateGuestRsvp = (guestId: string, rsvpStatus: GuestItem["rsvpStatus"]) => {
    mutateProject(project.id, (p) => ({
      ...p,
      guests: p.guests.map((g) =>
        g.id === guestId
          ? {
              ...g,
              rsvpStatus,
              pax: rsvpStatus === "Tidak Hadir" ? 0 : Math.max(1, g.pax),
            }
          : g
      ),
    }));
  };

  const removeGuest = (guestId: string) => {
    mutateProject(project.id, (p) => ({
      ...p,
      guests: p.guests.filter((g) => g.id !== guestId),
    }));
  };

  return (
    <div className="space-y-8">
      {/* KPI & Shareable RSVP Link */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-border-warm bg-white p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">
            Total Undangan Terdaftar
          </p>
          <p className="mt-1 font-serif text-3xl font-bold text-espresso">
            {project.guests.length}
          </p>
        </div>
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-800">
            Konfirmasi Hadir (Pax)
          </p>
          <p className="mt-1 font-serif text-3xl font-bold text-emerald-900">
            {summary.attendingPax} Pax{" "}
            <span className="font-sans text-xs font-normal">
              ({summary.attendingCount} undangan)
            </span>
          </p>
        </div>
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-amber-900">
            Menunggu Konfirmasi
          </p>
          <p className="mt-1 font-serif text-3xl font-bold text-amber-950">
            {summary.pendingCount}
          </p>
        </div>
        <div className="rounded-2xl border border-border-warm bg-white p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">
            Tidak Hadir
          </p>
          <p className="mt-1 font-serif text-3xl font-bold text-espresso-soft">
            {summary.declinedCount}
          </p>
        </div>
      </div>

      {/* Shareable RSVP Banner */}
      <div className="rounded-2xl border border-gold/40 bg-champagne p-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-gold-dark">
            Tautan RSVP Online untuk Tamu Undangan
          </p>
          <p className="mt-1 font-mono text-xs text-espresso break-all">{rsvpUrl}</p>
        </div>
        <div className="flex flex-wrap gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleCopyRsvp}
            className="inline-flex min-h-10 items-center gap-2 rounded-full bg-gold-dark px-4 text-xs font-semibold text-white hover:bg-gold-deep"
          >
            {copiedRsvp ? (
              <>
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                Tautan Disalin
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                Salin Tautan RSVP
              </>
            )}
          </button>
          <Link
            href={`/rsvp?inv=${encodeURIComponent(project.invoiceNumber)}`}
            target="_blank"
            className="inline-flex min-h-10 items-center gap-2 rounded-full border border-border-warm bg-white px-4 text-xs font-semibold text-espresso hover:border-gold"
          >
            <span>Buka Halaman RSVP</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {/* Add Manual + CSV Import */}
      <div className="grid gap-6 xl:grid-cols-12">
        <form
          onSubmit={handleAddGuest}
          className="rounded-2xl border border-border-warm bg-white p-5 space-y-4 xl:col-span-7"
        >
          <h2 className="font-serif text-xl font-semibold text-espresso">
            Tambah Tamu Undangan
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="g-name" className="block text-xs font-medium text-espresso">
                Nama Tamu *
              </label>
              <input
                id="g-name"
                type="text"
                required
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                placeholder="Bapak / Ibu..."
                className="mt-1 min-h-11 w-full rounded-xl border border-border-warm bg-ivory px-3 text-sm"
              />
            </div>
            <div>
              <label htmlFor="g-phone" className="block text-xs font-medium text-espresso">
                WhatsApp
              </label>
              <input
                id="g-phone"
                type="tel"
                value={guestPhone}
                onChange={(e) => setGuestPhone(e.target.value)}
                placeholder="0812..."
                className="mt-1 min-h-11 w-full rounded-xl border border-border-warm bg-ivory px-3 text-sm"
              />
            </div>
            <div>
              <label htmlFor="g-cat" className="block text-xs font-medium text-espresso">
                Kategori
              </label>
              <select
                id="g-cat"
                value={guestCategory}
                onChange={(e) => setGuestCategory(e.target.value as GuestCategory)}
                className="mt-1 min-h-11 w-full rounded-xl border border-border-warm bg-ivory px-3 text-sm"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="g-pax" className="block text-xs font-medium text-espresso">
                Kuota Pax
              </label>
              <input
                id="g-pax"
                type="number"
                min={1}
                max={10}
                value={guestPax}
                onChange={(e) => setGuestPax(Number(e.target.value))}
                className="mt-1 min-h-11 w-full rounded-xl border border-border-warm bg-ivory px-3 text-sm"
              />
            </div>
          </div>
          <button
            type="submit"
            className="inline-flex min-h-10 items-center gap-2 rounded-full bg-gold-dark px-5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-gold-deep"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Simpan Tamu
          </button>
        </form>

        <div className="rounded-2xl border border-border-warm bg-white p-5 space-y-4 xl:col-span-5">
          <h2 className="font-serif text-xl font-semibold text-espresso">
            Impor Massal CSV / Excel
          </h2>
          <p className="text-xs leading-relaxed text-espresso-soft">
            Unggah file <code className="font-mono">.csv</code> dengan kolom{" "}
            <code className="font-mono">Nama,WhatsApp,Kategori,Pax</code> untuk
            memasukkan puluhan tamu sekaligus.
          </p>
          <div className="flex flex-wrap gap-2.5">
            <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full bg-champagne px-4 text-xs font-semibold text-espresso hover:bg-gold-light/60">
              <Upload className="h-3.5 w-3.5 text-gold-dark" aria-hidden="true" />
              <span>Pilih File CSV</span>
              <input
                type="file"
                accept=".csv,.txt"
                onChange={handleCsvUpload}
                className="sr-only"
              />
            </label>
            <button
              type="button"
              onClick={handleDownloadSampleCsv}
              className="inline-flex min-h-10 items-center gap-2 rounded-full border border-border-warm px-4 text-xs font-semibold text-espresso-soft hover:border-gold"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Unduh Template CSV
            </button>
          </div>
          {importNotice && (
            <p role="status" className="text-xs font-medium text-emerald-800">
              {importNotice}
            </p>
          )}
        </div>
      </div>

      {/* Guest Table */}
      <div className="rounded-2xl border border-border-warm bg-white p-5 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="font-serif text-2xl font-semibold text-espresso">
            Daftar Tamu &amp; Penempatan Meja
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {(["Semua", ...CATEGORIES] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCatFilter(cat)}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                  catFilter === cat
                    ? "bg-gold-dark text-white"
                    : "border border-border-warm bg-ivory text-espresso-soft hover:border-gold"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div tabIndex={0} role="region" aria-label="Tabel Daftar Tamu" className="table-wrapper">
          <table className="responsive-data-table stack-mobile text-left text-sm">
            <thead>
              <tr className="border-b border-border-warm bg-ivory text-xs uppercase tracking-wider text-muted">
                <th className="px-3 py-3">Nama Tamu</th>
                <th className="px-3 py-3">Kategori</th>
                <th className="px-3 py-3">Status RSVP</th>
                <th className="px-3 py-3">Pax</th>
                <th className="px-3 py-3">Meja Seating</th>
                <th className="px-3 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-warm/60">
              {filteredGuests.map((g) => (
                <tr key={g.id}>
                  <td data-label="Nama" className="px-3 py-3 font-medium text-espresso">
                    <div>{g.name}</div>
                    {g.phone && <div className="text-xs text-muted">{g.phone}</div>}
                  </td>
                  <td data-label="Kategori" className="px-3 py-3">
                    <span className="rounded-full bg-champagne px-2.5 py-0.5 text-xs font-medium text-espresso">
                      {g.category}
                    </span>
                  </td>
                  <td data-label="RSVP" className="px-3 py-3">
                    <select
                      aria-label={`Status RSVP ${g.name}`}
                      value={g.rsvpStatus}
                      onChange={(e) =>
                        updateGuestRsvp(g.id, e.target.value as GuestItem["rsvpStatus"])
                      }
                      className="rounded-lg border border-border-warm bg-ivory px-2.5 py-1 text-xs font-medium"
                    >
                      <option value="Menunggu">Menunggu</option>
                      <option value="Hadir">Hadir</option>
                      <option value="Tidak Hadir">Tidak Hadir</option>
                    </select>
                  </td>
                  <td data-label="Pax" className="px-3 py-3 font-mono">
                    {g.pax}
                  </td>
                  <td data-label="Meja" className="px-3 py-3">
                    <select
                      aria-label={`Pilih meja untuk ${g.name}`}
                      value={g.tableId || ""}
                      onChange={(e) => assignGuestTable(g.id, e.target.value)}
                      className="max-w-48 rounded-lg border border-border-warm bg-ivory px-2.5 py-1 text-xs"
                    >
                      <option value="">Belum Ditempatkan</option>
                      {project.tables.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.name}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td data-label="Aksi" className="px-3 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => removeGuest(g.id)}
                      aria-label={`Hapus ${g.name}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted hover:bg-red-50 hover:text-crimson-lux"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Seating Chart Section */}
      <div className="rounded-2xl border border-border-warm bg-white p-6 space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-espresso">
              Seating Chart &amp; Denah Meja VIP
            </h2>
            <p className="text-xs text-espresso-soft">
              Kelola kapasitas kursi per meja dan ekspor daftar meja untuk tim
              penerima tamu (usher).
            </p>
          </div>
          <button
            type="button"
            onClick={handleExportSeatingCsv}
            className="inline-flex min-h-10 items-center gap-2 rounded-full border border-gold/60 bg-white px-4 text-xs font-semibold uppercase tracking-wider text-espresso hover:bg-gold-dark hover:text-white hover:border-gold-dark"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Ekspor Daftar Meja (CSV)
          </button>
        </div>

        <form onSubmit={handleAddTable} className="grid gap-3 rounded-xl bg-ivory p-4 sm:grid-cols-4">
          <input
            type="text"
            required
            value={tableName}
            onChange={(e) => setTableName(e.target.value)}
            placeholder="Nama Meja (mis. Meja VIP 4)"
            aria-label="Nama meja baru"
            className="min-h-10 rounded-lg border border-border-warm bg-white px-3 text-sm sm:col-span-2"
          />
          <input
            type="text"
            value={tableZone}
            onChange={(e) => setTableZone(e.target.value)}
            placeholder="Zona (mis. Sayap Barat)"
            aria-label="Zona meja"
            className="min-h-10 rounded-lg border border-border-warm bg-white px-3 text-sm"
          />
          <div className="flex gap-2">
            <input
              type="number"
              min={2}
              max={30}
              value={tableCap}
              onChange={(e) => setTableCap(Number(e.target.value))}
              aria-label="Kapasitas kursi"
              className="min-h-10 w-20 rounded-lg border border-border-warm bg-white px-2 text-sm font-mono"
            />
            <button
              type="submit"
              className="flex-1 min-h-10 rounded-lg bg-gold-dark px-3 text-xs font-semibold text-white hover:bg-gold-deep"
            >
              + Meja
            </button>
          </div>
        </form>

        <div className="grid gap-4 md:grid-cols-2">
          {project.tables.map((tbl) => {
            const guestsAtTable = project.guests.filter((g) => g.tableId === tbl.id);
            const usedSeats = guestsAtTable.reduce((s, g) => s + Math.max(1, g.pax), 0);
            const pct = Math.min(100, Math.round((usedSeats / tbl.capacity) * 100));
            return (
              <div
                key={tbl.id}
                className="rounded-xl border border-border-warm bg-ivory/60 p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-serif text-lg font-semibold text-espresso">
                      {tbl.name}
                    </h3>
                    <p className="text-xs text-muted">{tbl.zone}</p>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 font-mono text-xs font-semibold text-espresso border border-border-warm">
                    <Users className="h-3 w-3 text-gold-dark" aria-hidden="true" />
                    {usedSeats}/{tbl.capacity}
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-champagne-deep">
                  <div
                    className={`h-full rounded-full ${
                      usedSeats > tbl.capacity ? "bg-crimson-lux" : "bg-gold-dark"
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                {guestsAtTable.length === 0 ? (
                  <p className="text-xs italic text-muted">
                    Belum ada tamu yang ditempatkan di meja ini.
                  </p>
                ) : (
                  <ul className="space-y-1 text-xs text-espresso-soft">
                    {guestsAtTable.map((g) => (
                      <li key={g.id} className="flex justify-between">
                        <span>{g.name}</span>
                        <span className="font-mono">{g.pax} pax</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
