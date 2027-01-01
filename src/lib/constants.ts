import type { OrderStatus, SaleMode } from "@/db/schema";

export type Locale = "ar" | "en";

export const SALE_MODES: SaleMode[] = [
  "buy",
  "pharmacy_only",
  "reference",
  "hidden",
];

export const ORDER_STATUS_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  new: ["confirmed", "cancelled"],
  confirmed: ["packed", "cancelled"],
  packed: ["shipped", "cancelled"],
  shipped: ["delivered", "returned"],
  delivered: ["returned"],
  returned: [],
  cancelled: [],
};

export const EGYPT_GOVERNORATES: {
  id: string;
  ar: string;
  en: string;
  defaultShipping: number;
}[] = [
  { id: "cairo", ar: "القاهرة", en: "Cairo", defaultShipping: 50 },
  { id: "giza", ar: "الجيزة", en: "Giza", defaultShipping: 50 },
  { id: "alexandria", ar: "الإسكندرية", en: "Alexandria", defaultShipping: 60 },
  { id: "qalyubia", ar: "القليوبية", en: "Qalyubia", defaultShipping: 55 },
  { id: "dakahlia", ar: "الدقهلية", en: "Dakahlia", defaultShipping: 65 },
  { id: "sharqia", ar: "الشرقية", en: "Sharqia", defaultShipping: 65 },
  { id: "gharbia", ar: "الغربية", en: "Gharbia", defaultShipping: 65 },
  { id: "menoufia", ar: "المنوفية", en: "Menoufia", defaultShipping: 65 },
  { id: "beheira", ar: "البحيرة", en: "Beheira", defaultShipping: 65 },
  { id: "kafr-el-sheikh", ar: "كفر الشيخ", en: "Kafr El-Sheikh", defaultShipping: 70 },
  { id: "damietta", ar: "دمياط", en: "Damietta", defaultShipping: 70 },
  { id: "port-said", ar: "بورسعيد", en: "Port Said", defaultShipping: 70 },
  { id: "ismailia", ar: "الإسماعيلية", en: "Ismailia", defaultShipping: 70 },
  { id: "suez", ar: "السويس", en: "Suez", defaultShipping: 70 },
  { id: "fayoum", ar: "الفيوم", en: "Fayoum", defaultShipping: 70 },
  { id: "beni-suef", ar: "بني سويف", en: "Beni Suef", defaultShipping: 75 },
  { id: "minya", ar: "المنيا", en: "Minya", defaultShipping: 75 },
  { id: "asyut", ar: "أسيوط", en: "Asyut", defaultShipping: 80 },
  { id: "sohag", ar: "سوهاج", en: "Sohag", defaultShipping: 85 },
  { id: "qena", ar: "قنا", en: "Qena", defaultShipping: 85 },
  { id: "luxor", ar: "الأقصر", en: "Luxor", defaultShipping: 90 },
  { id: "aswan", ar: "أسوان", en: "Aswan", defaultShipping: 95 },
  { id: "red-sea", ar: "البحر الأحمر", en: "Red Sea", defaultShipping: 95 },
  { id: "matrouh", ar: "مطروح", en: "Matrouh", defaultShipping: 95 },
  { id: "new-valley", ar: "الوادي الجديد", en: "New Valley", defaultShipping: 100 },
  { id: "north-sinai", ar: "شمال سيناء", en: "North Sinai", defaultShipping: 100 },
  { id: "south-sinai", ar: "جنوب سيناء", en: "South Sinai", defaultShipping: 100 },
];

export const DEFAULT_FREE_SHIPPING_THRESHOLD = 750;
export const EGYPTIAN_MOBILE_REGEX = /^01[0125][0-9]{8}$/;

export function getGovernorateLabel(id: string, locale: Locale): string {
  const found = EGYPT_GOVERNORATES.find(
    (g) => g.id === id || g.ar === id || g.en === id
  );
  if (!found) return id;
  return locale === "ar" ? found.ar : found.en;
}

export function getShippingFeeForGovernorate(
  govId: string,
  subtotal: number,
  freeThreshold: number = DEFAULT_FREE_SHIPPING_THRESHOLD,
  overrides?: Record<string, number>
): number {
  if (subtotal >= freeThreshold && freeThreshold > 0) return 0;
  if (overrides && typeof overrides[govId] === "number") {
    return overrides[govId];
  }
  const found = EGYPT_GOVERNORATES.find(
    (g) => g.id === govId || g.ar === govId || g.en === govId
  );
  return found ? found.defaultShipping : 75;
}
