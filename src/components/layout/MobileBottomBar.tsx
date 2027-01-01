"use client";

import Link from "next/link";
import { Home, Search, Tag, ShoppingBag, Package } from "lucide-react";
import { useCart } from "@/components/cart/CartContext";
import { getDictionary } from "@/i18n";
import { localeHref, formatNumber } from "@/lib/format";
import type { Locale } from "@/lib/constants";

export function MobileBottomBar({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const { cart, setDrawerOpen } = useCart();

  return (
    <nav
      aria-label="Mobile navigation"
      className="no-print lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[var(--cream)] border-t border-[var(--goldline)] safe-area-bottom"
    >
      <div className="grid grid-cols-5 h-[56px] items-center">
        <Link
          href={localeHref("/", locale)}
          className="flex flex-col items-center justify-center gap-0.5 text-[10px] text-[var(--ink-2)] hover:text-[var(--gold)]"
        >
          <Home className="w-[18px] h-[18px]" />
          <span>{dict.nav.home}</span>
        </Link>
        <Link
          href={localeHref("/shop", locale)}
          className="flex flex-col items-center justify-center gap-0.5 text-[10px] text-[var(--ink-2)] hover:text-[var(--gold)]"
        >
          <Search className="w-[18px] h-[18px]" />
          <span>{dict.nav.search}</span>
        </Link>
        <Link
          href={localeHref("/shop?featured=1", locale)}
          className="flex flex-col items-center justify-center gap-0.5 text-[10px] text-[var(--ink-2)] hover:text-[var(--gold)]"
        >
          <Tag className="w-[18px] h-[18px]" />
          <span>{dict.nav.offers}</span>
        </Link>
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className="relative flex flex-col items-center justify-center gap-0.5 text-[10px] text-[var(--ink-2)] hover:text-[var(--gold)] cursor-pointer"
        >
          <ShoppingBag className="w-[18px] h-[18px]" />
          {cart.count > 0 && (
            <span className="absolute top-0.5 end-[22%] min-w-[16px] h-4 px-1 rounded-full bg-[var(--gold-2)] text-[#1C1B18] text-[9px] font-bold inline-flex items-center justify-center">
              {formatNumber(cart.count, locale)}
            </span>
          )}
          <span>{dict.nav.cart}</span>
        </button>
        <Link
          href={localeHref("/checkout", locale)}
          className="flex flex-col items-center justify-center gap-0.5 text-[10px] text-[var(--ink-2)] hover:text-[var(--gold)]"
        >
          <Package className="w-[18px] h-[18px]" />
          <span>{dict.nav.account}</span>
        </Link>
      </div>
    </nav>
  );
}
