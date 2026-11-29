"use client";

import Image from "next/image";
import { Printer } from "lucide-react";
import { ModalDialog } from "./ModalDialog";
import { formatDateID, formatIDR } from "@/lib/format";
import type { PaymentTerm, WeddingProject } from "@/lib/types";

interface PrintableInvoiceModalProps {
  open: boolean;
  onClose: () => void;
  project: WeddingProject;
  selectedPayment?: PaymentTerm | null;
}

export function PrintableInvoiceModal({
  open,
  onClose,
  project,
  selectedPayment,
}: PrintableInvoiceModalProps) {
  const isReceipt = Boolean(selectedPayment && selectedPayment.status === "Terverifikasi");
  const docTitle = isReceipt
    ? `Kwitansi Pembayaran Resmi — ${selectedPayment?.receiptNumber || project.invoiceNumber}`
    : `Invoice Resmi — ${project.invoiceNumber}`;

  const totalVerified = project.payments
    .filter((p) => p.status === "Terverifikasi")
    .reduce((sum, p) => sum + p.amount, 0);

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title={docTitle}
      subtitle="Dokumen resmi Kemari Wedding Organizer Surabaya (dapat dicetak atau disimpan sebagai PDF)"
      maxWidthClass="max-w-3xl"
    >
      <div className="space-y-6 rounded-xl border border-border-warm bg-white p-6 sm:p-8">
        {/* Letterhead */}
        <div className="flex flex-col gap-4 border-b-2 border-gold/50 pb-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="relative h-14 w-14 overflow-hidden rounded-full border border-gold/40 bg-ivory">
              <Image
                src="/images/logo.png"
                alt="Logo Kemari Wedding Organizer"
                fill
                sizes="56px"
                className="object-cover"
              />
            </div>
            <div>
              <p className="font-serif text-2xl font-bold text-espresso">
                Kemari Wedding Organizer
              </p>
              <p className="text-xs text-espresso-soft">
                Jl. Darmo Permai Selatan No. 48, Surabaya • +62 812-3456-7890
              </p>
            </div>
          </div>
          <div className="text-left sm:text-right">
            <span className="inline-block rounded-full bg-champagne px-3 py-1 text-xs font-semibold uppercase tracking-widest text-gold-dark">
              {isReceipt ? "KWITANSI LUNAS" : "OFFICIAL INVOICE"}
            </span>
            <p className="mt-1.5 font-mono text-sm font-semibold text-espresso">
              {isReceipt
                ? selectedPayment?.receiptNumber
                : project.invoiceNumber}
            </p>
          </div>
        </div>

        {/* Client & Event Details */}
        <div className="grid gap-4 rounded-xl bg-ivory p-4 sm:grid-cols-2 text-sm">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">
              Ditagihkan Kepada
            </p>
            <p className="mt-1 font-serif text-lg font-semibold text-espresso">
              {project.coupleDisplay}
            </p>
            <p className="text-espresso-soft">{project.email}</p>
            <p className="text-espresso-soft">WA: {project.whatsapp}</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">
              Detail Acara Pernikahan
            </p>
            <p className="mt-1 font-medium text-espresso">{project.packageName}</p>
            <p className="text-espresso-soft">{project.venueName}</p>
            <p className="text-espresso-soft">
              Tanggal Acara: {formatDateID(project.receptionDate)}
            </p>
          </div>
        </div>

        {/* Line Items */}
        {isReceipt && selectedPayment ? (
          <div className="space-y-3 rounded-xl border border-emerald-200 bg-emerald-50/40 p-5 text-sm">
            <div className="flex justify-between">
              <span className="text-espresso-soft">Telah Terima Dari:</span>
              <span className="font-semibold text-espresso">{project.coupleDisplay}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-espresso-soft">Untuk Pembayaran:</span>
              <span className="font-semibold text-espresso">
                {selectedPayment.termName} — {selectedPayment.description}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-espresso-soft">Tanggal Verifikasi:</span>
              <span className="font-medium text-espresso">
                {formatDateID(selectedPayment.verifiedAt || selectedPayment.dueDate)}
              </span>
            </div>
            <div className="flex justify-between border-t border-emerald-200 pt-3 text-base">
              <span className="font-semibold text-espresso">Jumlah Diterima:</span>
              <span className="font-mono font-bold text-emerald-800">
                {formatIDR(selectedPayment.amount)}
              </span>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border-warm text-xs uppercase tracking-wider text-muted">
                  <th className="py-2.5">Termin</th>
                  <th className="py-2.5">Keterangan</th>
                  <th className="py-2.5">Jatuh Tempo</th>
                  <th className="py-2.5">Status</th>
                  <th className="py-2.5 text-right">Nominal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-warm/60">
                {project.payments.map((term) => (
                  <tr key={term.id}>
                    <td className="py-3 font-semibold text-espresso">{term.termName}</td>
                    <td className="py-3 text-espresso-soft">{term.description}</td>
                    <td className="py-3 text-espresso-soft">{formatDateID(term.dueDate)}</td>
                    <td className="py-3">
                      <span className="rounded-full bg-champagne px-2.5 py-0.5 text-xs font-medium text-espresso">
                        {term.status}
                      </span>
                    </td>
                    <td className="py-3 text-right font-mono font-medium text-espresso">
                      {formatIDR(term.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-border-warm font-semibold">
                  <td colSpan={4} className="pt-3 text-right text-espresso-soft">
                    Total Nilai Paket / Tagihan:
                  </td>
                  <td className="pt-3 text-right font-mono text-espresso">
                    {formatIDR(project.payments.reduce((s, p) => s + p.amount, 0))}
                  </td>
                </tr>
                <tr>
                  <td colSpan={4} className="py-1 text-right text-emerald-800">
                    Total Terverifikasi:
                  </td>
                  <td className="py-1 text-right font-mono font-semibold text-emerald-800">
                    {formatIDR(totalVerified)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}

        <div className="flex flex-col gap-4 border-t border-border-warm pt-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="text-xs text-muted space-y-1">
            <p className="font-semibold text-espresso">Rekening Resmi Kemari Wedding Organizer:</p>
            <p>Bank BCA KCU Darmo Surabaya — 088-712-9900 (a.n. PT Kemari Cipta Peristiwa)</p>
            <p>Bank Mandiri Surabaya — 142-00-9821771-0 (a.n. PT Kemari Cipta Peristiwa)</p>
          </div>
          <div className="text-left sm:text-right text-xs text-espresso-soft">
            <p>Surabaya, {formatDateID(project.createdAt)}</p>
            <p className="mt-6 font-serif text-base font-semibold text-espresso">
              {project.picPlanner}
            </p>
            <p className="text-[11px] text-muted">Lead Wedding Planner • Kemari WO</p>
          </div>
        </div>
      </div>

      <div className="mt-5 flex justify-end gap-3 no-print">
        <button
          type="button"
          onClick={onClose}
          className="rounded-full border border-border-warm px-5 py-2.5 text-sm font-medium text-espresso-soft hover:bg-ivory"
        >
          Tutup
        </button>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 rounded-full bg-gold-dark px-5 py-2.5 text-sm font-semibold text-white hover:bg-gold-deep"
        >
          <Printer className="h-4 w-4" aria-hidden="true" />
          Cetak / Simpan PDF
        </button>
      </div>
    </ModalDialog>
  );
}
