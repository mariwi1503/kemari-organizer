"use client";

import { useState } from "react";
import { Check, Copy, ExternalLink, KeyRound, ShieldCheck } from "lucide-react";
import { ModalDialog } from "./ModalDialog";
import { buildWhatsAppLink } from "@/lib/format";

interface CredentialModalProps {
  open: boolean;
  onClose: () => void;
  coupleDisplay: string;
  invoiceNumber: string;
  plainPin: string;
  whatsapp: string;
  mode: "confirm" | "reset";
}

export function CredentialModal({
  open,
  onClose,
  coupleDisplay,
  invoiceNumber,
  plainPin,
  whatsapp,
  mode,
}: CredentialModalProps) {
  const [copied, setCopied] = useState(false);

  const loginUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/login`
      : "https://kemariwedding.id/login";

  const whatsappMessage = [
    `Yth. *${coupleDisplay}*,`,
    "",
    mode === "confirm"
      ? "Selamat! Pemesanan Anda bersama *Kemari Wedding Organizer Surabaya* telah kami konfirmasi."
      : "Berikut adalah pembaruan kredensial akses Portal Klien *Kemari Wedding Organizer Surabaya* Anda:",
    "",
    `*Nomor Invoice:* ${invoiceNumber}`,
    `*PIN Akses (6 Digit):* ${plainPin}`,
    `*Tautan Portal Klien:* ${loginUrl}`,
    "",
    "Silakan masuk menggunakan Nomor Invoice dan PIN di atas untuk memantau countdown, timeline persiapan, anggaran, daftar tamu RSVP, dan mengunduh invoice resmi.",
    "Demi keamanan, Anda dapat mengganti PIN standar melalui menu Pengaturan PIN setelah login.",
    "",
    "Salam hangat,",
    "*Tim Kemari Wedding Organizer — Surabaya*",
  ].join("\n");

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(whatsappMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard fallback ignored
    }
  };

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title={
        mode === "confirm"
          ? "Booking Dikonfirmasi & Akun Klien Aktif"
          : "PIN Akses Klien Berhasil Direset"
      }
      subtitle="Salin pesan WhatsApp di bawah untuk langsung dikirimkan kepada pasangan pengantin."
      maxWidthClass="max-w-xl"
    >
      <div className="space-y-5">
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 flex items-start gap-3">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" aria-hidden="true" />
          <div className="text-sm text-emerald-950">
            <p className="font-semibold">
              Proyek {coupleDisplay} berstatus Confirmed
            </p>
            <p className="mt-0.5 text-emerald-800">
              PIN 6 digit telah di-hash secara kriptografis (SHA-256) di penyimpanan
              portal. Catat atau kirimkan segera karena plaintext PIN hanya tampil
              pada jendela ini.
            </p>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-border-warm bg-ivory p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">
              Nomor Invoice
            </p>
            <p className="mt-1 font-mono text-lg font-bold text-espresso">
              {invoiceNumber}
            </p>
          </div>
          <div className="rounded-xl border border-gold/50 bg-champagne p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-gold-dark">
              PIN Akses (6 Digit)
            </p>
            <p className="mt-1 inline-flex items-center gap-2 font-mono text-2xl font-bold tracking-[0.2em] text-espresso">
              <KeyRound className="h-4 w-4 text-gold-dark" aria-hidden="true" />
              {plainPin}
            </p>
          </div>
        </div>

        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">
            Pratinjau Pesan WhatsApp
          </p>
          <pre className="max-h-52 overflow-y-auto whitespace-pre-wrap rounded-xl border border-border-warm bg-ivory p-4 font-sans text-xs leading-relaxed text-espresso-soft">
            {whatsappMessage}
          </pre>
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-gold-dark px-5 text-sm font-semibold text-white transition hover:bg-gold-deep"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4" aria-hidden="true" />
                Pesan WhatsApp Disalin
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" aria-hidden="true" />
                Salin Pesan WhatsApp
              </>
            )}
          </button>
          <a
            href={buildWhatsAppLink(whatsapp, whatsappMessage)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-gold bg-champagne px-5 text-sm font-semibold text-espresso transition hover:bg-gold-light/40"
          >
            <span>Kirim via WhatsApp</span>
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </div>
    </ModalDialog>
  );
}
