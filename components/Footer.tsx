import Link from "next/link";
import { MapPin, Phone, Mail, Clock, ShieldCheck } from "lucide-react";
import { LogoMark } from "./LogoMark";
import { ADMIN_WA_NUMBER, buildWhatsAppLink } from "@/lib/format";

export function Footer() {
  const waHref = buildWhatsAppLink(
    ADMIN_WA_NUMBER,
    "Halo Kemari Wedding Organizer Surabaya, saya ingin berkonsultasi mengenai rencana pernikahan kami."
  );

  return (
    <footer className="mt-auto border-t border-gold/30 bg-champagne text-espresso no-print">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-3 rounded-2xl border border-border-warm bg-white/90 px-4 py-2.5 shadow-xs">
              <LogoMark size="sm" />
            </div>
            <p className="text-sm leading-relaxed text-espresso-soft">
              Wedding Organizer &amp; Luxury Planner berbasis di Surabaya. Merancang
              selebrasi pernikahan adat, modern, dan intimate yang tenang,
              elegan, serta terukur melalui portal pemantauan klien terpadu.
            </p>
          </div>

          <div>
            <h2 className="font-serif text-lg font-semibold text-gold-dark">
              Navigasi Layanan
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-espresso-soft">
              <li>
                <Link href="/paket" className="hover:text-gold-dark transition">
                  Katalog Paket Pernikahan
                </Link>
              </li>
              <li>
                <Link href="/portofolio" className="hover:text-gold-dark transition">
                  Portofolio &amp; Galeri Acara
                </Link>
              </li>
              <li>
                <Link href="/vendor" className="hover:text-gold-dark transition">
                  Direktori Rekanan Vendor Surabaya
                </Link>
              </li>
              <li>
                <Link href="/kalkulator" className="hover:text-gold-dark transition">
                  Kalkulator Estimasi Biaya
                </Link>
              </li>
              <li>
                <Link href="/blog" className="hover:text-gold-dark transition">
                  Jurnal &amp; Tips Pernikahan
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="font-serif text-lg font-semibold text-gold-dark">
              Portal &amp; Akses
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-espresso-soft">
              <li>
                <Link href="/konsultasi" className="hover:text-gold-dark transition">
                  Ajukan Konsultasi &amp; Booking
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-gold-dark transition">
                  Login Dashboard Klien (Invoice &amp; PIN)
                </Link>
              </li>
              <li>
                <Link href="/rsvp?inv=INV-WO-2026-0108" className="hover:text-gold-dark transition">
                  Portal RSVP Online Tamu
                </Link>
              </li>
              <li>
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1.5 font-medium text-gold-dark hover:underline"
                >
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  Dashboard Admin &amp; Planner
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="font-serif text-lg font-semibold text-gold-dark">
              Atelier Surabaya
            </h2>
            <ul className="mt-4 space-y-3 text-sm text-espresso-soft">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-dark" aria-hidden="true" />
                <span>
                  Jl. Darmo Permai Selatan No. 48, Dukuhpakis, Surabaya 60226,
                  Jawa Timur
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-gold-dark" aria-hidden="true" />
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-gold-dark"
                >
                  +62 812-3456-7890 (WhatsApp Concierge)
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-gold-dark" aria-hidden="true" />
                <span>concierge@kemariwedding.id</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Clock className="h-4 w-4 shrink-0 text-gold-dark" aria-hidden="true" />
                <span>Selasa – Minggu, 10.00 – 19.00 WIB</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t border-border-warm pt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between text-xs text-muted">
          <p>
            © 2026 Kemari Wedding Organizer Surabaya. Seluruh hak cipta dilindungi.
          </p>
          <p>
            Bespoke Luxury Wedding Planning • Surabaya, Sidoarjo, Gresik &amp; Destination
          </p>
        </div>
      </div>
    </footer>
  );
}
