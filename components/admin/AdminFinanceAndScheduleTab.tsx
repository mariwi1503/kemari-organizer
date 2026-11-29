"use client";

import { useMemo, useState } from "react";
import {
  Calendar,
  CheckCircle2,
  Plus,
  Receipt,
  TrendingUp,
} from "lucide-react";
import { mutateProject, useKemariDatabase, verifyProjectPayment } from "@/lib/store";
import { formatDateID, formatIDR } from "@/lib/format";
import { ModalDialog } from "@/components/ModalDialog";
import { PrintableInvoiceModal } from "@/components/PrintableInvoiceModal";
import type {
  PaymentTerm,
  PaymentTermName,
  ScheduleEvent,
  WeddingProject,
} from "@/lib/types";

export function AdminFinanceTab() {
  const { db } = useKemariDatabase();
  const [selectedProjectId, setSelectedProjectId] = useState(
    db.projects[0]?.id || ""
  );
  const [termName, setTermName] = useState<PaymentTermName>("Add-On");
  const [desc, setDesc] = useState("");
  const [amount, setAmount] = useState(8500000);
  const [dueDate, setDueDate] = useState("2026-12-20");
  const [invoiceFormOpen, setInvoiceFormOpen] = useState(false);
  const [receiptModalData, setReceiptModalData] = useState<{
    project: WeddingProject;
    payment: PaymentTerm;
  } | null>(null);

  const financialSummary = useMemo(() => {
    let totalVerifiedIncome = 0;
    let totalPendingIncome = 0;
    let totalOpsExpense = 0;
    let totalVendorCommission = 0;

    db.projects.forEach((p) => {
      totalOpsExpense += p.operationalExpense;
      p.payments.forEach((pay) => {
        if (pay.status === "Terverifikasi") totalVerifiedIncome += pay.amount;
        else totalPendingIncome += pay.amount;
      });
      p.lockedVendors.forEach((v) => {
        totalVendorCommission += v.commissionAmount;
      });
    });

    return {
      totalVerifiedIncome,
      totalPendingIncome,
      totalOpsExpense,
      totalVendorCommission,
      netEstimate:
        totalVerifiedIncome + totalVendorCommission - totalOpsExpense,
    };
  }, [db.projects]);

  const handleCreateInvoiceTerm = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const pid = selectedProjectId || db.projects[0]?.id;
    if (!pid || !desc.trim()) return;
    const newTerm: PaymentTerm = {
      id: `pay-${Date.now().toString(36)}`,
      termName,
      description: desc.trim(),
      dueDate,
      amount: Number(amount) || 0,
      status: "Belum Bayar",
    };
    mutateProject(pid, (p) => ({
      ...p,
      payments: [...p.payments, newTerm],
    }));
    setDesc("");
    setInvoiceFormOpen(false);
  };

  const verifyPayment = (project: WeddingProject, payId: string) => {
    verifyProjectPayment(project.id, payId);
  };

  return (
    <div className="space-y-8">
      {/* Financial KPI */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-800">
            Pemasukan Terverifikasi
          </p>
          <p className="mt-1 font-mono text-xl font-bold text-emerald-950">
            {formatIDR(financialSummary.totalVerifiedIncome)}
          </p>
        </div>
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-amber-900">
            Piutang / Menunggu Verifikasi
          </p>
          <p className="mt-1 font-mono text-xl font-bold text-amber-950">
            {formatIDR(financialSummary.totalPendingIncome)}
          </p>
        </div>
        <div className="rounded-2xl border border-border-warm bg-white p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">
            Total Komisi Vendor
          </p>
          <p className="mt-1 font-mono text-xl font-bold text-gold-dark">
            {formatIDR(financialSummary.totalVendorCommission)}
          </p>
        </div>
        <div className="rounded-2xl border border-border-warm bg-white p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">
            Beban Operasional WO
          </p>
          <p className="mt-1 font-mono text-xl font-bold text-espresso">
            {formatIDR(financialSummary.totalOpsExpense)}
          </p>
        </div>
      </div>

      {/* Verification Queue & Project Financials */}
      <div className="rounded-2xl border border-border-warm bg-white p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-gold-dark" aria-hidden="true" />
            <h2 className="font-serif text-2xl font-semibold text-espresso">
              Verifikasi Bukti Transfer &amp; Rekap Per Proyek
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setInvoiceFormOpen(true)}
            className="inline-flex min-h-10 items-center gap-2 rounded-full bg-gold-dark px-5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-gold-deep"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Buat Tagihan Baru
          </button>
        </div>

        <div className="space-y-6">
          {db.projects.map((proj) => {
            const verifiedSum = proj.payments
              .filter((p) => p.status === "Terverifikasi")
              .reduce((s, p) => s + p.amount, 0);
            const commSum = proj.lockedVendors.reduce(
              (s, v) => s + v.commissionAmount,
              0
            );
            return (
              <div
                key={proj.id}
                className="rounded-2xl border border-border-warm bg-ivory/60 p-5 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-warm pb-3">
                  <div>
                    <h3 className="font-serif text-xl font-semibold text-espresso">
                      {proj.coupleDisplay}{" "}
                      <span className="font-mono text-xs text-gold-dark">
                        ({proj.invoiceNumber})
                      </span>
                    </h3>
                    <p className="text-xs text-muted">
                      Pemasukan Verified: <strong>{formatIDR(verifiedSum)}</strong> •
                      Ops WO: <strong>{formatIDR(proj.operationalExpense)}</strong> •
                      Komisi Vendor: <strong>{formatIDR(commSum)}</strong>
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  {proj.payments.map((pay) => (
                    <div
                      key={pay.id}
                      className="flex flex-col gap-3 rounded-xl border border-border-warm bg-white p-3.5 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="text-sm">
                        <p className="font-semibold text-espresso">
                          {pay.termName} — {formatIDR(pay.amount)}
                        </p>
                        <p className="text-xs text-espresso-soft">
                          {pay.description}
                          {pay.proofFileName
                            ? ` • File bukti: ${pay.proofFileName}`
                            : ""}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            pay.status === "Terverifikasi"
                              ? "bg-emerald-100 text-emerald-800"
                              : pay.status === "Menunggu Verifikasi"
                              ? "bg-amber-100 text-amber-900"
                              : "bg-ivory text-muted border border-border-warm"
                          }`}
                        >
                          {pay.status}
                        </span>
                        {pay.status !== "Terverifikasi" ? (
                          <button
                            type="button"
                            onClick={() => verifyPayment(proj, pay.id)}
                            className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-emerald-700 px-3.5 text-xs font-semibold text-white hover:bg-emerald-800"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                            Verifikasi &amp; Terbitkan Kwitansi
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              setReceiptModalData({ project: proj, payment: pay })
                            }
                            className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-border-warm px-3 text-xs font-semibold text-espresso hover:border-gold"
                          >
                            <Receipt className="h-3.5 w-3.5 text-gold-dark" aria-hidden="true" />
                            Kwitansi PDF
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {receiptModalData && (
        <PrintableInvoiceModal
          open={Boolean(receiptModalData)}
          onClose={() => setReceiptModalData(null)}
          project={receiptModalData.project}
          selectedPayment={receiptModalData.payment}
        />
      )}

      <ModalDialog
        open={invoiceFormOpen}
        onClose={() => setInvoiceFormOpen(false)}
        title="Buat Tagihan Termin / Add-On Klien"
        subtitle="Tagihan baru otomatis muncul di menu Anggaran & Billing Dashboard Klien."
        maxWidthClass="max-w-xl"
      >
        <form onSubmit={handleCreateInvoiceTerm} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="fin-proj" className="block text-sm font-medium text-espresso">
                Proyek Klien
              </label>
              <select
                id="fin-proj"
                value={selectedProjectId || db.projects[0]?.id || ""}
                onChange={(e) => setSelectedProjectId(e.target.value)}
                className="mt-1 min-h-11 w-full rounded-xl border border-border-warm bg-ivory px-3 text-sm"
              >
                {db.projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.coupleDisplay} ({p.invoiceNumber})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="fin-term" className="block text-sm font-medium text-espresso">
                Jenis Termin
              </label>
              <select
                id="fin-term"
                value={termName}
                onChange={(e) => setTermName(e.target.value as PaymentTermName)}
                className="mt-1 min-h-11 w-full rounded-xl border border-border-warm bg-ivory px-3 text-sm"
              >
                <option value="Add-On">Add-On</option>
                <option value="DP 1">DP 1</option>
                <option value="DP 2">DP 2</option>
                <option value="Pelunasan">Pelunasan</option>
              </select>
            </div>
            <div>
              <label htmlFor="fin-amount" className="block text-sm font-medium text-espresso">
                Nominal Tagihan (IDR)
              </label>
              <input
                id="fin-amount"
                type="number"
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
                className="mt-1 min-h-11 w-full rounded-xl border border-border-warm bg-ivory px-3 font-mono text-sm"
              />
            </div>
            <div>
              <label htmlFor="fin-due" className="block text-sm font-medium text-espresso">
                Jatuh Tempo
              </label>
              <input
                id="fin-due"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="mt-1 min-h-11 w-full rounded-xl border border-border-warm bg-ivory px-3 text-sm"
              />
            </div>
          </div>
          <div>
            <label htmlFor="fin-desc" className="block text-sm font-medium text-espresso">
              Keterangan Tagihan
            </label>
            <input
              id="fin-desc"
              type="text"
              required
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              placeholder="Contoh: Tambahan Live Streaming Multi-Cam"
              className="mt-1 min-h-11 w-full rounded-xl border border-border-warm bg-ivory px-3 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setInvoiceFormOpen(false)}
              className="rounded-full border border-border-warm px-5 py-2 text-xs font-semibold text-espresso-soft"
            >
              Batal
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-full bg-gold-dark px-5 py-2 text-xs font-semibold uppercase tracking-wider text-white hover:bg-gold-deep"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Terbitkan Tagihan
            </button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}

export function AdminScheduleTab() {
  const { db, updateDb } = useKemariDatabase();
  const [checkDate, setCheckDate] = useState("2027-02-14");
  const [title, setTitle] = useState("");
  const [type, setType] = useState<ScheduleEvent["type"]>("Technical Meeting");
  const [date, setDate] = useState("2026-12-22");
  const [time, setTime] = useState("14.00 WIB");
  const [location, setLocation] = useState("Atelier Kemari Surabaya");
  const [coupleName, setCoupleName] = useState("Raka & Anindita");
  const [scheduleModalOpen, setScheduleModalOpen] = useState(false);

  const bookedOnCheckDate = db.scheduleEvents.filter(
    (ev) => ev.date === checkDate
  );

  const sortedEvents = useMemo(
    () => [...db.scheduleEvents].sort((a, b) => a.date.localeCompare(b.date)),
    [db.scheduleEvents]
  );

  const handleAddEvent = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!title.trim()) return;
    const item: ScheduleEvent = {
      id: `sch-${Date.now().toString(36)}`,
      title: title.trim(),
      type,
      date,
      time,
      location,
      coupleName,
      notes: "Dijadwalkan melalui Panel Admin.",
    };
    updateDb((cur) => ({ ...cur, scheduleEvents: [item, ...cur.scheduleEvents] }));
    setTitle("");
    setScheduleModalOpen(false);
  };

  return (
    <div className="space-y-8">
      {/* Date Availability Checker */}
      <div className="rounded-2xl border border-gold/40 bg-champagne p-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-serif text-2xl font-semibold text-espresso">
            Cek Ketersediaan Tanggal Tim Kemari
          </h2>
          <p className="text-xs text-espresso-soft">
            Periksa bentrok jadwal Hari-H atau agenda penting lainnya di Surabaya.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="date"
            value={checkDate}
            onChange={(e) => setCheckDate(e.target.value)}
            aria-label="Pilih tanggal untuk cek ketersediaan"
            className="min-h-11 rounded-xl border border-border-warm bg-white px-3 text-sm"
          />
          {bookedOnCheckDate.length === 0 ? (
            <span className="rounded-full bg-emerald-100 px-4 py-2 text-xs font-semibold text-emerald-800">
              Tanggal Tersedia (Kosong)
            </span>
          ) : (
            <span className="rounded-full bg-amber-100 px-4 py-2 text-xs font-semibold text-amber-900">
              Terisi {bookedOnCheckDate.length} Agenda:{" "}
              {bookedOnCheckDate.map((b) => b.title).join(", ")}
            </span>
          )}
        </div>
      </div>

      {/* Unified Schedule List */}
      <div className="rounded-2xl border border-border-warm bg-white p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-gold-dark" aria-hidden="true" />
            <h3 className="font-serif text-2xl font-semibold text-espresso">
              Kalender Event Terpadu ({sortedEvents.length})
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setScheduleModalOpen(true)}
            className="inline-flex min-h-10 items-center gap-2 rounded-full bg-gold-dark px-5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-gold-deep"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Tambah Agenda
          </button>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {sortedEvents.map((ev) => (
            <div
              key={ev.id}
              className={`rounded-xl border p-4 space-y-1.5 ${
                ev.type === "Hari-H"
                  ? "border-gold bg-champagne"
                  : "border-border-warm bg-ivory/60"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-gold-dark border border-border-warm">
                  {ev.type}
                </span>
                <span className="font-mono text-xs font-semibold text-espresso">
                  {formatDateID(ev.date)} • {ev.time}
                </span>
              </div>
              <h4 className="font-serif text-xl font-semibold text-espresso">
                {ev.title}
              </h4>
              <p className="text-xs text-espresso-soft">
                {ev.location} {ev.coupleName ? `• Klien: ${ev.coupleName}` : ""}
              </p>
            </div>
          ))}
        </div>
      </div>

      <ModalDialog
        open={scheduleModalOpen}
        onClose={() => setScheduleModalOpen(false)}
        title="Tambah Agenda Kalender Event"
        subtitle="Jadwalkan pertemuan, fitting, food tasting, survey venue, atau Hari-H."
        maxWidthClass="max-w-xl"
      >
        <form onSubmit={handleAddEvent} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="sch-title" className="block text-sm font-medium text-espresso">
                Judul Agenda
              </label>
              <input
                id="sch-title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: Fitting 2 Gaun Resepsi"
                className="mt-1 min-h-11 w-full rounded-xl border border-border-warm bg-ivory px-3 text-sm"
              />
            </div>
            <div>
              <label htmlFor="sch-type" className="block text-sm font-medium text-espresso">
                Jenis Agenda
              </label>
              <select
                id="sch-type"
                value={type}
                onChange={(e) => setType(e.target.value as ScheduleEvent["type"])}
                className="mt-1 min-h-11 w-full rounded-xl border border-border-warm bg-ivory px-3 text-sm"
              >
                <option value="Technical Meeting">Technical Meeting</option>
                <option value="Fitting">Fitting</option>
                <option value="Food Tasting">Food Tasting</option>
                <option value="Survey Venue">Survey Venue</option>
                <option value="Hari-H">Hari-H</option>
              </select>
            </div>
            <div>
              <label htmlFor="sch-date" className="block text-sm font-medium text-espresso">
                Tanggal
              </label>
              <input
                id="sch-date"
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="mt-1 min-h-11 w-full rounded-xl border border-border-warm bg-ivory px-3 text-sm"
              />
            </div>
            <div>
              <label htmlFor="sch-time" className="block text-sm font-medium text-espresso">
                Jam (WIB)
              </label>
              <input
                id="sch-time"
                type="text"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="mt-1 min-h-11 w-full rounded-xl border border-border-warm bg-ivory px-3 text-sm"
              />
            </div>
            <div>
              <label htmlFor="sch-couple" className="block text-sm font-medium text-espresso">
                Pasangan Klien
              </label>
              <input
                id="sch-couple"
                type="text"
                value={coupleName}
                onChange={(e) => setCoupleName(e.target.value)}
                className="mt-1 min-h-11 w-full rounded-xl border border-border-warm bg-ivory px-3 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="sch-loc" className="block text-sm font-medium text-espresso">
                Lokasi Surabaya
              </label>
              <input
                id="sch-loc"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="mt-1 min-h-11 w-full rounded-xl border border-border-warm bg-ivory px-3 text-sm"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setScheduleModalOpen(false)}
              className="rounded-full border border-border-warm px-5 py-2 text-xs font-semibold text-espresso-soft"
            >
              Batal
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-full bg-gold-dark px-5 py-2 text-xs font-semibold uppercase tracking-wider text-white hover:bg-gold-deep"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Simpan Agenda
            </button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
