import type { Locale } from "./constants";

export function formatNumber(value: number, locale: Locale): string {
  const nf = new Intl.NumberFormat(locale === "ar" ? "ar-EG" : "en-EG");
  return nf.format(value);
}

export function formatPriceParts(
  amount: number,
  locale: Locale
): { number: string; currency: string; isPrefix: boolean } {
  const num = formatNumber(amount, locale);
  if (locale === "ar") {
    return { number: num, currency: "ج.م", isPrefix: false };
  }
  return { number: num, currency: "EGP", isPrefix: true };
}

export function formatPrice(amount: number, locale: Locale): string {
  const parts = formatPriceParts(amount, locale);
  return parts.isPrefix
    ? `${parts.currency} ${parts.number}`
    : `${parts.number} ${parts.currency}`;
}

export function formatDate(
  date: Date | string | number | null | undefined,
  locale: Locale
): string {
  if (!date) return "";
  const d = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(d.getTime())) return String(date);
  return new Intl.DateTimeFormat(locale === "ar" ? "ar-EG" : "en-EG", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(d);
}

export function computeVatFromGross(gross: number, vatRate: number = 0.14): number {
  if (!gross || vatRate <= 0) return 0;
  return Math.round(gross - gross / (1 + vatRate));
}

export function localeHref(path: string, locale: Locale): string {
  const clean = path.startsWith("/") ? path : `/${path}`;
  if (locale === "ar") return clean;
  if (clean === "/") return "/en";
  return `/en${clean}`;
}

export function stripLocalePrefix(pathname: string): {
  locale: Locale;
  path: string;
} {
  if (pathname === "/en" || pathname === "/en/") {
    return { locale: "en", path: "/" };
  }
  if (pathname.startsWith("/en/")) {
    return { locale: "en", path: pathname.slice(3) };
  }
  return { locale: "ar", path: pathname };
}

export function isApprovalExpired(validUntil: string): boolean {
  if (!validUntil) return false;
  const end = new Date(validUntil);
  if (Number.isNaN(end.getTime())) return false;
  end.setHours(23, 59, 59, 999);
  return end.getTime() < Date.now();
}

export function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(" ");
}
