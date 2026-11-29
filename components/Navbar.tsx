"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, KeyRound, CalendarHeart, ShieldCheck, X } from "lucide-react";
import { useRef } from "react";
import { LogoMark } from "./LogoMark";

const NAV_LINKS = [
  { href: "/", label: "Beranda" },
  { href: "/paket", label: "Paket" },
  { href: "/portofolio", label: "Portofolio" },
  { href: "/vendor", label: "Vendor" },
  { href: "/kalkulator", label: "Estimasi Biaya" },
  { href: "/blog", label: "Jurnal" },
];

export function Navbar() {
  const pathname = usePathname();
  const menuRef = useRef<HTMLUListElement>(null);

  const closePopover = () => {
    try {
      const el = menuRef.current as (HTMLUListElement & { hidePopover?: () => void }) | null;
      if (el && typeof el.hidePopover === "function") {
        el.hidePopover();
      }
    } catch {
      // Ignore if not open
    }
  };

  return (
    <header className="site-header sticky top-0 z-40 border-b border-border-warm/80 bg-ivory/92 backdrop-blur-md no-print">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="shrink-0 focus-visible:outline-gold-dark">
          <LogoMark size="sm" />
        </Link>

        {/* Desktop Inline Navigation */}
        <nav aria-label="Navigasi Utama" className="hidden items-center gap-1 lg:flex">
          <ul className="flex items-center gap-1">
            {NAV_LINKS.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`relative px-3.5 py-2 text-sm font-medium transition-colors ${
                      active
                        ? "text-gold-dark font-semibold after:absolute after:inset-x-3.5 after:bottom-0.5 after:h-0.5 after:bg-gold-dark"
                        : "text-espresso-soft hover:text-espresso"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Desktop Actions */}
        <div className="hidden items-center gap-2.5 lg:flex">
          <Link
            href="/login"
            aria-current={pathname === "/login" ? "page" : undefined}
            className="inline-flex h-10 items-center gap-2 rounded-full border border-border-warm bg-white px-4 text-xs font-semibold uppercase tracking-wider text-espresso transition hover:border-gold hover:bg-champagne"
          >
            <KeyRound className="h-3.5 w-3.5 text-gold-dark" aria-hidden="true" />
            Login Klien
          </Link>
          <Link
            href="/konsultasi"
            className="inline-flex h-10 items-center gap-2 rounded-full bg-gold-dark px-5 text-xs font-semibold uppercase tracking-wider text-white shadow-sm transition hover:bg-gold-deep"
          >
            <CalendarHeart className="h-3.5 w-3.5" aria-hidden="true" />
            Konsultasi
          </Link>
        </div>

        {/* Mobile Popover Navigation */}
        <nav aria-label="Navigasi Mobile" className="flex items-center gap-2 lg:hidden">
          <Link
            href="/login"
            className="inline-flex h-10 items-center gap-1.5 rounded-full border border-border-warm bg-white px-3.5 text-xs font-semibold text-espresso"
          >
            <KeyRound className="h-3.5 w-3.5 text-gold-dark" aria-hidden="true" />
            <span>Klien</span>
          </Link>
          <button
            type="button"
            className="menu-button inline-flex h-11 w-11 items-center justify-center rounded-full border border-border-warm bg-white text-espresso shadow-xs transition hover:border-gold"
            popoverTarget="site-menu"
            popoverTargetAction="toggle"
            aria-controls="site-menu"
            aria-label="Buka menu navigasi"
          >
            <Menu className="h-5 w-5 text-gold-dark" aria-hidden="true" />
          </button>

          <ul
            ref={menuRef}
            id="site-menu"
            className="site-menu rounded-2xl border border-border-warm bg-white p-4 shadow-2xl"
            {...({ popover: "auto" } as Record<string, string>)}
          >
            <li className="mb-2 flex items-center justify-between border-b border-border-warm pb-2">
              <span className="font-serif text-lg font-semibold text-espresso">
                Menu Kemari
              </span>
              <button
                type="button"
                popoverTarget="site-menu"
                popoverTargetAction="hide"
                aria-label="Tutup menu"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border-warm text-espresso-soft"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </li>
            {NAV_LINKS.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={closePopover}
                    aria-current={active ? "page" : undefined}
                    className={`flex min-h-11 items-center justify-between rounded-xl px-3 py-2 text-sm font-medium ${
                      active
                        ? "bg-champagne font-semibold text-gold-dark border-l-2 border-gold-dark"
                        : "text-espresso-soft hover:bg-ivory"
                    }`}
                  >
                    <span>{item.label}</span>
                  </Link>
                </li>
              );
            })}
            <li className="mt-3 space-y-2 border-t border-border-warm pt-3">
              <Link
                href="/konsultasi"
                onClick={closePopover}
                className="flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-gold-dark px-4 text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-gold-deep"
              >
                <CalendarHeart className="h-4 w-4" aria-hidden="true" />
                Konsultasi Sekarang
              </Link>
              <Link
                href="/admin"
                onClick={closePopover}
                className="flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-border-warm bg-ivory px-4 text-xs font-semibold text-espresso-soft"
              >
                <ShieldCheck className="h-4 w-4 text-gold-dark" aria-hidden="true" />
                Portal Admin / Planner
              </Link>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
