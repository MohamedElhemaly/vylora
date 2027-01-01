"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, ShoppingBag, Lock, Menu, X, Package } from "lucide-react";
import { Wordmark } from "@/components/ui/Wordmark";
import { LanguageSwitch } from "@/components/ui/LanguageSwitch";
import { useCart } from "@/components/cart/CartContext";
import { getDictionary } from "@/i18n";
import { localeHref, cn, formatNumber } from "@/lib/format";
import type { Locale } from "@/lib/constants";

export function SiteHeader({
  locale,
  announcements,
}: {
  locale: Locale;
  announcements: [string, string, string];
}) {
  const dict = getDictionary(locale);
  const { cart, setDrawerOpen } = useCart();
  const router = useRouter();
  const [scrolled, setScrolled] = React.useState(false);
  const [menuOpen, setMenuOpen] = React.useState(false);
  const [searchOpen, setSearchOpen] = React.useState(false);
  const [searchQ, setSearchQ] = React.useState("");

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 120);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const navItems = [
    { label: dict.nav.home, href: localeHref("/", locale) },
    { label: dict.nav.products, href: localeHref("/shop", locale) },
    { label: dict.nav.about, href: localeHref("/about", locale) },
    { label: dict.nav.quality, href: localeHref("/quality", locale) },
    { label: dict.nav.team, href: localeHref("/team", locale) },
    { label: dict.nav.contact, href: localeHref("/contact", locale) },
  ];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchOpen(false);
    const trimmed = searchQ.trim();
    router.push(
      trimmed
        ? `${localeHref("/shop", locale)}?q=${encodeURIComponent(trimmed)}`
        : localeHref("/shop", locale)
    );
  };

  return (
    <header className="no-print w-full sticky top-0 z-40">
      {/* 7.1 Announcement bar */}
      <div className="bg-[var(--ink)] text-[var(--cream-2)] text-[12px] border-b border-[var(--gold)]/30">
        <div className="vylora-container min-h-[40px] py-1.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-x-3 gap-y-1 flex-wrap min-w-0 leading-[1.6]">
            <span className="text-[var(--gold-3)] whitespace-nowrap">
              {announcements[0]}
            </span>
            <span
              className="hidden sm:inline text-[var(--gold)]/60"
              aria-hidden="true"
            >
              ·
            </span>
            <span className="hidden sm:inline whitespace-nowrap">
              {announcements[1]}
            </span>
            <span
              className="hidden md:inline text-[var(--gold)]/60"
              aria-hidden="true"
            >
              ·
            </span>
            <span className="hidden md:inline whitespace-nowrap">
              {announcements[2]}
            </span>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <span
              dir="ltr"
              className="hidden md:inline font-caps text-[10.5px] text-[var(--gold-3)] leading-none"
              style={{ letterSpacing: "0.14em" }}
            >
              EGP
            </span>
            <LanguageSwitch locale={locale} compact />
          </div>
        </div>
      </div>

      {/* 7.2 Main Header */}
      <div
        className={cn(
          "transition-all duration-200 border-b",
          scrolled
            ? "bg-[var(--cream)]/92 backdrop-blur-md border-[var(--goldline)] shadow-[var(--shadow-1)]"
            : "bg-[var(--cream)] border-[var(--line)]"
        )}
      >
        <div className="vylora-container h-[76px] lg:h-[86px] flex items-center justify-between gap-4">
          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Open menu"
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 text-[var(--ink)] hover:text-[var(--gold)] cursor-pointer"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Desktop left spacer / Wordmark */}
          <div className="hidden lg:flex items-center gap-5 min-w-0">
            <nav aria-label="Main navigation" className="flex items-center gap-5">
              {navItems.slice(0, 3).map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="text-[13.5px] text-[var(--ink-2)] hover:text-[var(--gold)] transition-colors whitespace-nowrap"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>

          {/* Centered Wordmark */}
          <div className="shrink-0">
            <Wordmark locale={locale} size="md" />
          </div>

          {/* Desktop right nav + tools */}
          <div className="hidden lg:flex items-center gap-5 min-w-0">
            <nav aria-label="Secondary navigation" className="flex items-center gap-5">
              {navItems.slice(3).map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="text-[13.5px] text-[var(--ink-2)] hover:text-[var(--gold)] transition-colors whitespace-nowrap"
                >
                  {item.label}
                </Link>
              ))}
              <Link
                href={localeHref("/medicines", locale)}
                className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[var(--green)] border border-[var(--goldline)] rounded-full px-3 py-1.5 hover:border-[var(--gold)] transition-colors whitespace-nowrap"
              >
                <Lock className="w-3.5 h-3.5 text-[var(--gold)] shrink-0" aria-hidden="true" />
                <span>{dict.nav.hcp}</span>
              </Link>
            </nav>

            <div className="flex items-center gap-1.5 ps-2 border-s border-[var(--line)]">
              <button
                type="button"
                onClick={() => setSearchOpen((s) => !s)}
                aria-label={dict.nav.search}
                className="w-10 h-10 inline-flex items-center justify-center rounded-full text-[var(--ink)] hover:bg-[var(--cream-3)] transition-colors cursor-pointer"
              >
                <Search className="w-4 h-4" />
              </button>
              <Link
                href={localeHref("/checkout", locale) + "#lookup"}
                aria-label={dict.nav.account}
                className="w-10 h-10 inline-flex items-center justify-center rounded-full text-[var(--ink)] hover:bg-[var(--cream-3)] transition-colors"
              >
                <Package className="w-4 h-4" />
              </Link>
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                aria-label={dict.nav.cart}
                className="inline-flex items-center gap-2 h-10 px-3.5 rounded-full bg-[var(--ink)] text-[var(--cream-2)] hover:bg-[var(--ink-2)] transition-colors cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4 text-[var(--gold-3)]" />
                <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-[var(--gold-2)] text-[#1C1B18] text-[11px] font-bold">
                  {formatNumber(cart.count, locale)}
                </span>
              </button>
            </div>
          </div>

          {/* Mobile Cart Icon */}
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label={dict.nav.cart}
            className="lg:hidden relative inline-flex items-center justify-center w-10 h-10 text-[var(--ink)] cursor-pointer"
          >
            <ShoppingBag className="w-5 h-5" />
            {cart.count > 0 && (
              <span className="absolute top-1 end-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[var(--gold-2)] text-[#1C1B18] text-[10px] font-bold inline-flex items-center justify-center">
                {formatNumber(cart.count, locale)}
              </span>
            )}
          </button>
        </div>

        {/* Inline search bar */}
        {searchOpen && (
          <div className="border-t border-[var(--line)] bg-[var(--cream-2)]">
            <form
              onSubmit={handleSearch}
              className="vylora-container py-3 flex items-center gap-3"
            >
              <Search className="w-4 h-4 text-[var(--gold)] shrink-0" />
              <input
                type="search"
                autoFocus
                value={searchQ}
                onChange={(e) => setSearchQ(e.target.value)}
                placeholder={dict.common.searchPlaceholder}
                className="flex-1 bg-transparent text-[14px] text-[var(--ink)] placeholder:text-[var(--muted)] focus:outline-none min-h-[40px]"
              />
              <button
                type="submit"
                className="px-4 h-9 rounded-[var(--r-sm)] gold-grad-bg text-[#1C1B18] text-[13px] font-medium cursor-pointer"
              >
                {dict.nav.search}
              </button>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label={dict.common.close}
                className="p-2 text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}
      </div>

      {/* Mobile slide-over nav */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-[#1C1B18]/45"
            onClick={() => setMenuOpen(false)}
          />
          <div className="relative z-10 w-[82vw] max-w-[320px] h-full bg-[var(--cream-2)] border-e border-[var(--goldline)] flex flex-col p-6">
            <div className="flex items-center justify-between pb-5 border-b border-[var(--line)]">
              <Wordmark locale={locale} size="sm" />
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label={dict.common.close}
                className="w-9 h-9 inline-flex items-center justify-center rounded-full border border-[var(--line)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <nav className="flex flex-col divide-y divide-[var(--line)] mt-2">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="py-3.5 text-[15px] text-[var(--ink)] hover:text-[var(--gold)]"
                >
                  {item.label}
                </Link>
              ))}
              <Link
                href={localeHref("/pharmacies", locale)}
                onClick={() => setMenuOpen(false)}
                className="py-3.5 text-[15px] text-[var(--ink)] hover:text-[var(--gold)]"
              >
                {dict.nav.pharmacies}
              </Link>
              <Link
                href={localeHref("/journal", locale)}
                onClick={() => setMenuOpen(false)}
                className="py-3.5 text-[15px] text-[var(--ink)] hover:text-[var(--gold)]"
              >
                {dict.nav.journal}
              </Link>
              <Link
                href={localeHref("/medicines", locale)}
                onClick={() => setMenuOpen(false)}
                className="py-3.5 text-[15px] font-medium text-[var(--green)] flex items-center gap-2"
              >
                <Lock className="w-4 h-4 text-[var(--gold)]" />
                <span>{dict.nav.hcp}</span>
              </Link>
            </nav>
            <div className="mt-auto pt-6 border-t border-[var(--line)] flex items-center justify-between">
              <LanguageSwitch locale={locale} />
              <span className="text-[11px] text-[var(--muted)]">
                {dict.common.codOnly}
              </span>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
