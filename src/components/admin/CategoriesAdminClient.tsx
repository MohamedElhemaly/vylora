"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { SaleModeBadge } from "@/components/ui/SaleModeBadge";
import { Button } from "@/components/ui/Button";
import type { SaleMode } from "@/db/schema";

const MODE_LABELS: Record<SaleMode, string> = {
  buy: "قابل للبيع",
  pharmacy_only: "صيدليات فقط",
  reference: "للمتخصصين فقط",
  hidden: "مخفي",
};

export function CategoriesAdminClient({
  categories,
}: {
  categories: {
    id: string;
    slug: string;
    nameAr: string;
    nameEn: string;
    saleMode: SaleMode;
    descriptionAr: string;
    visible: boolean;
  }[];
}) {
  const router = useRouter();
  const [busy, setBusy] = React.useState<string | null>(null);

  const flipMode = async (cat: { id: string; nameAr: string; saleMode: SaleMode }, nextMode: SaleMode) => {
    if (nextMode === cat.saleMode) return;
    const ok = window.confirm(
      `سيتم تحويل كل منتجات هذه الفئة إلى «${MODE_LABELS[nextMode]}». هل تريد المتابعة؟`
    );
    if (!ok) return;
    setBusy(cat.id);
    try {
      const res = await fetch(`/api/admin/categories/${cat.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ saleMode: nextMode }),
      });
      if (res.ok) router.refresh();
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[26px] font-bold">الفئات وأوضاع التداول</h1>
        <p className="text-[13.5px] text-[var(--muted)] mt-1">
          تغيير الوضع الافتراضي لفئة يُطبَّق فورًا على كل منتجاتها غير المستثناة ويسجّل في سجل التدقيق.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {categories.map((cat) => (
          <div
            key={cat.id}
            className="bg-[var(--cream-2)] border border-[var(--goldline)] rounded-[var(--r-sm)] p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
          >
            <div className="space-y-1.5">
              <div className="flex items-center gap-3">
                <h2 className="text-[20px] font-bold">{cat.nameAr}</h2>
                <SaleModeBadge mode={cat.saleMode} locale="ar" />
              </div>
              <div className="text-[13px] text-[var(--muted)]">{cat.descriptionAr}</div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {(["buy", "pharmacy_only", "reference", "hidden"] as SaleMode[]).map((mode) => (
                <Button
                  key={mode}
                  type="button"
                  size="sm"
                  disabled={busy === cat.id}
                  variant={cat.saleMode === mode ? "gold" : "ghost"}
                  onClick={() => flipMode(cat, mode)}
                >
                  {MODE_LABELS[mode]}
                </Button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
