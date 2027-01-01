"use client";

import * as React from "react";
import Link from "next/link";
import { Minus, Plus, Trash2 } from "lucide-react";
import { Drawer } from "@/components/ui/Drawer";
import { Button, ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/TableAndEmpty";
import { Price } from "@/components/ui/Price";
import { getDictionary } from "@/i18n";
import { localeHref, cn } from "@/lib/format";
import type { Locale } from "@/lib/constants";
import type { HydratedCart } from "@/lib/queries";

interface CartContextValue {
  cart: HydratedCart;
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  loading: boolean;
  addToCart: (productId: string, qty?: number) => Promise<boolean>;
  updateQty: (itemId: string, qty: number) => Promise<void>;
  removeItem: (itemId: string) => Promise<void>;
  refreshCart: () => Promise<void>;
  showToast: (message: string, tone?: "info" | "error") => void;
}

const CartContext = React.createContext<CartContextValue | null>(null);

export function useCart() {
  const ctx = React.useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}

export function CartProvider({
  locale,
  initialCart,
  children,
}: {
  locale: Locale;
  initialCart?: HydratedCart;
  children: React.ReactNode;
}) {
  const dict = getDictionary(locale);
  const [cart, setCart] = React.useState<HydratedCart>(
    initialCart || { items: [], count: 0, subtotal: 0, vat: 0, droppedItems: [] }
  );
  const [drawerOpen, setDrawerOpen] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [toast, setToast] = React.useState<{
    message: string;
    tone: "info" | "error";
  } | null>(null);

  const showToast = React.useCallback(
    (message: string, tone: "info" | "error" = "info") => {
      setToast({ message, tone });
    },
    []
  );

  React.useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  const refreshCart = React.useCallback(async () => {
    try {
      const res = await fetch("/api/cart", { cache: "no-store" });
      if (!res.ok) return;
      const data: HydratedCart = await res.json();
      setCart(data);
      if (data.droppedItems && data.droppedItems.length > 0) {
        showToast(dict.cart.droppedToast, "info");
      }
    } catch {
      // silent
    }
  }, [dict.cart.droppedToast, showToast]);

  React.useEffect(() => {
    refreshCart();
  }, [refreshCart]);

  const addToCart = React.useCallback(
    async (productId: string, qty: number = 1) => {
      setLoading(true);
      try {
        const res = await fetch("/api/cart", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productId, qty }),
        });
        const data = await res.json();
        if (!res.ok) {
          showToast(data.error || dict.cart.notBuyable, "error");
          return false;
        }
        setCart(data);
        showToast(dict.cart.addedToast, "info");
        setDrawerOpen(true);
        return true;
      } catch {
        showToast(dict.errors.generic, "error");
        return false;
      } finally {
        setLoading(false);
      }
    },
    [dict.cart.addedToast, dict.cart.notBuyable, dict.errors.generic, showToast]
  );

  const updateQty = React.useCallback(
    async (itemId: string, qty: number) => {
      setLoading(true);
      try {
        const res = await fetch(`/api/cart/${itemId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ qty }),
        });
        const data = await res.json();
        if (!res.ok) {
          showToast(data.error || dict.errors.generic, "error");
          return;
        }
        setCart(data);
      } finally {
        setLoading(false);
      }
    },
    [dict.errors.generic, showToast]
  );

  const removeItem = React.useCallback(async (itemId: string) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/cart/${itemId}`, { method: "DELETE" });
      if (res.ok) {
        const data = await res.json();
        setCart(data);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  return (
    <CartContext.Provider
      value={{
        cart,
        drawerOpen,
        setDrawerOpen,
        loading,
        addToCart,
        updateQty,
        removeItem,
        refreshCart,
        showToast,
      }}
    >
      {children}

      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={dict.cart.title}
        footer={
          cart.items.length > 0 ? (
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between text-[13.5px] text-[var(--muted)]">
                <span>{dict.common.subtotal}</span>
                <Price amount={cart.subtotal} locale={locale} size="sm" />
              </div>
              <div className="flex items-center justify-between text-[13px] text-[var(--muted)]">
                <span>{dict.common.shipping}</span>
                <span>{dict.cart.shippingAtCheckout}</span>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-[var(--line)]">
                <span className="font-bold text-[15px]">{dict.common.total}</span>
                <Price amount={cart.subtotal} locale={locale} size="md" />
              </div>
              <p className="text-[11.5px] text-[var(--muted)]">
                {dict.common.vatIncluded} · {dict.common.codOnly}
              </p>
              <ButtonLink
                href={localeHref("/checkout", locale)}
                variant="gold"
                className="w-full"
                onClick={() => setDrawerOpen(false)}
              >
                {dict.cart.checkout}
              </ButtonLink>
            </div>
          ) : undefined
        }
      >
        {cart.items.length === 0 ? (
          <EmptyState
            message={dict.cart.empty}
            action={
              <ButtonLink
                href={localeHref("/shop", locale)}
                variant="ghost"
                onClick={() => setDrawerOpen(false)}
              >
                {dict.cart.emptyAction}
              </ButtonLink>
            }
          />
        ) : (
          <ul className="divide-y divide-[var(--line)]">
            {cart.items.map((item) => (
              <li key={item.id} className="py-4 flex gap-3.5">
                <Link
                  href={localeHref(`/p/${item.slug}`, locale)}
                  onClick={() => setDrawerOpen(false)}
                  className="w-[56px] h-[66px] shrink-0 bg-[var(--sand)]/40 border border-[var(--line)] overflow-hidden rounded-[var(--r-sm)]"
                >
                  {item.imageFileId && (
                    <img
                      src={`/api/files/${item.imageFileId}`}
                      alt={locale === "ar" ? item.nameAr : item.nameEn}
                      className="w-full h-full object-cover"
                    />
                  )}
                </Link>
                <div className="flex-1 min-w-0">
                  <Link
                    href={localeHref(`/p/${item.slug}`, locale)}
                    onClick={() => setDrawerOpen(false)}
                    className="text-[14px] font-medium text-[var(--ink)] hover:text-[var(--gold)] line-clamp-1"
                  >
                    {locale === "ar" ? item.nameAr : item.nameEn}
                  </Link>
                  <p className="text-[12px] text-[var(--muted)] line-clamp-1 mt-0.5">
                    {locale === "ar" ? item.shortAr : item.shortEn}
                  </p>
                  <div className="flex items-center justify-between mt-2.5 gap-2">
                    <div className="inline-flex items-center border border-[var(--line)] rounded-[var(--r-sm)] bg-[var(--cream)]">
                      <button
                        type="button"
                        disabled={loading || item.qty <= 1}
                        onClick={() => updateQty(item.id, item.qty - 1)}
                        aria-label="Decrease quantity"
                        className="w-8 h-8 inline-flex items-center justify-center hover:text-[var(--gold)] disabled:opacity-40 cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-8 text-center text-[13px] font-medium">
                        {item.qty}
                      </span>
                      <button
                        type="button"
                        disabled={loading || item.qty >= item.stock}
                        onClick={() => updateQty(item.id, item.qty + 1)}
                        aria-label="Increase quantity"
                        className="w-8 h-8 inline-flex items-center justify-center hover:text-[var(--gold)] disabled:opacity-40 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <Price amount={item.lineTotal} locale={locale} size="sm" />
                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => removeItem(item.id)}
                      aria-label={dict.cart.remove}
                      className="p-1.5 text-[var(--muted)] hover:text-[#7E3124] cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Drawer>

      {/* Toast — bottom-center on mobile, bottom-inline-start on desktop */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={cn(
            "fixed bottom-[76px] lg:bottom-6 start-1/2 -translate-x-1/2 lg:start-6 lg:translate-x-0 z-50 px-5 py-3 rounded-[var(--r-sm)] border shadow-[var(--shadow-2)] text-[13.5px] max-w-[92vw]",
            toast.tone === "error"
              ? "bg-[#7E3124] text-[var(--cream-2)] border-[#5A2118]"
              : "bg-[var(--ink)] text-[var(--cream-2)] border-[var(--gold)]"
          )}
        >
          {toast.message}
        </div>
      )}
    </CartContext.Provider>
  );
}

export function AddToCartButton({
  productId,
  qty = 1,
  disabled = false,
  label,
  variant = "dark",
  className,
}: {
  productId: string;
  qty?: number;
  disabled?: boolean;
  label: string;
  variant?: "dark" | "gold";
  className?: string;
}) {
  const { addToCart, loading } = useCart();

  return (
    <Button
      type="button"
      variant={variant}
      disabled={disabled || loading}
      onClick={() => addToCart(productId, qty)}
      className={cn(
        variant === "dark" && "text-[var(--gold-3)] hover:text-[var(--cream-2)]",
        className
      )}
    >
      {label}
    </Button>
  );
}
