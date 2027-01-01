"use client";

import * as React from "react";
import { Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useCart } from "@/components/cart/CartContext";
import { formatPrice } from "@/lib/format";
import { getDictionary } from "@/i18n";
import type { Locale } from "@/lib/constants";

export function BuyBox({
  productId,
  price,
  stock,
  locale,
}: {
  productId: string;
  price: number;
  stock: number;
  locale: Locale;
}) {
  const dict = getDictionary(locale);
  const { addToCart, loading } = useCart();
  const [qty, setQty] = React.useState(1);
  const outOfStock = stock <= 0;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="inline-flex items-center justify-between border border-[var(--goldline)] rounded-[var(--r-sm)] bg-[var(--cream-2)] h-[50px] sm:w-[136px] shrink-0">
          <button
            type="button"
            disabled={outOfStock || qty <= 1}
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            aria-label="Decrease quantity"
            className="w-[44px] h-full inline-flex items-center justify-center hover:text-[var(--gold)] disabled:opacity-40 cursor-pointer"
          >
            <Minus className="w-4 h-4" />
          </button>
          <span className="text-[15px] font-medium px-2">{qty}</span>
          <button
            type="button"
            disabled={outOfStock || qty >= stock}
            onClick={() => setQty((q) => Math.min(stock, q + 1))}
            aria-label="Increase quantity"
            className="w-[44px] h-full inline-flex items-center justify-center hover:text-[var(--gold)] disabled:opacity-40 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        <Button
          type="button"
          variant="gold"
          size="lg"
          disabled={outOfStock || loading}
          onClick={() => addToCart(productId, qty)}
          className="flex-1"
        >
          {outOfStock
            ? dict.common.outOfStock
            : `${dict.common.addToCart}، ${formatPrice(price * qty, locale)}`}
        </Button>
      </div>

      <div className="flex items-center gap-2 text-[13px] text-[var(--ink-2)]">
        <span
          className={`w-2.5 h-2.5 rounded-full shrink-0 ${
            outOfStock ? "bg-[#7E3124]" : "bg-[var(--green)]"
          }`}
          aria-hidden="true"
        />
        <span>
          {outOfStock ? dict.common.outOfStock : dict.product.stockLine}
        </span>
      </div>
    </div>
  );
}
