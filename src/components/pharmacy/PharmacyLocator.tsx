"use client";

import * as React from "react";
import { MapPin, Phone, Clock } from "lucide-react";
import { EGYPT_GOVERNORATES, getGovernorateLabel, type Locale } from "@/lib/constants";

export interface PharmacyRow {
  pharmacy: {
    id: string;
    name: string;
    nameEn: string;
    governorate: string;
    area: string;
    address: string;
    phone: string;
    hours: string;
  };
  availability: string;
}

export function PharmacyLocator({
  items,
  locale,
}: {
  items: PharmacyRow[];
  locale: Locale;
}) {
  const [selectedGov, setSelectedGov] = React.useState("all");

  const availableGovs = React.useMemo(() => {
    const set = new Set(items.map((i) => i.pharmacy.governorate));
    return EGYPT_GOVERNORATES.filter((g) => set.has(g.id));
  }, [items]);

  const filtered =
    selectedGov === "all"
      ? items
      : items.filter((i) => i.pharmacy.governorate === selectedGov);

  return (
    <div id="pharmacies" className="scroll-mt-28">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-[22px] font-bold text-[var(--ink)]">
            {locale === "ar" ? "محدّد الصيدليات" : "Pharmacy Locator"}
          </h2>
          <p className="text-[13px] text-[var(--muted)] mt-1">
            {locale === "ar"
              ? "يعرض حالة التوفر في الفروع الشريكة فقط، بدون أسعار."
              : "Shows branch availability across partner pharmacies only, never a price."}
          </p>
        </div>

        <select
          value={selectedGov}
          onChange={(e) => setSelectedGov(e.target.value)}
          aria-label={locale === "ar" ? "تصفية بالمحافظة" : "Filter by governorate"}
          className="min-h-[44px] px-4 bg-[var(--cream-2)] border border-[var(--goldline)] rounded-[var(--r-sm)] text-[14px] text-[var(--ink)]"
        >
          <option value="all">
            {locale === "ar" ? "كل المحافظات" : "All governorates"} ({items.length})
          </option>
          {availableGovs.map((g) => (
            <option key={g.id} value={g.id}>
              {locale === "ar" ? g.ar : g.en}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map(({ pharmacy, availability }) => (
          <div
            key={pharmacy.id}
            className="bg-[var(--cream-2)] border border-[var(--line)] rounded-[var(--r-sm)] p-5 flex flex-col gap-2.5"
          >
            <div className="flex items-start justify-between gap-2">
              <h3 className="text-[15.5px] font-bold text-[var(--ink)]">
                {locale === "ar" ? pharmacy.name : pharmacy.nameEn || pharmacy.name}
              </h3>
              <span
                className={`px-2.5 py-1 rounded-full text-[11px] font-medium shrink-0 ${
                  availability === "in_stock"
                    ? "bg-[var(--green)] text-[var(--cream-2)]"
                    : "bg-[var(--cream-3)] text-[var(--ink-2)] border border-[var(--line)]"
                }`}
              >
                {availability === "in_stock"
                  ? locale === "ar"
                    ? "متوفر"
                    : "In Stock"
                  : locale === "ar"
                  ? "اطلب من الصيدلية"
                  : "On Request"}
              </span>
            </div>

            <div className="text-[12.5px] text-[var(--gold)] font-medium">
              {getGovernorateLabel(pharmacy.governorate, locale)} · {pharmacy.area}
            </div>

            <div className="flex items-start gap-2 text-[13px] text-[var(--muted)]">
              <MapPin className="w-3.5 h-3.5 mt-1 shrink-0 text-[var(--gold)]" />
              <span>{pharmacy.address}</span>
            </div>

            <div className="flex items-center gap-2 text-[13px] text-[var(--ink-2)]">
              <Phone className="w-3.5 h-3.5 shrink-0 text-[var(--gold)]" />
              <span dir="ltr" className="font-mono text-[12.5px]">
                {pharmacy.phone}
              </span>
            </div>

            <div className="flex items-center gap-2 text-[12px] text-[var(--muted)] mt-auto pt-2 border-t border-[var(--line)]">
              <Clock className="w-3.5 h-3.5 shrink-0" />
              <span dir="ltr">{pharmacy.hours}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
