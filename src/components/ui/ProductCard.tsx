import Link from "next/link";
import { MapPin, Lock } from "lucide-react";
import { Price } from "@/components/ui/Price";
import { AddToCartButton } from "@/components/cart/CartContext";
import { localeHref } from "@/lib/format";
import { getDictionary } from "@/i18n";
import type { Locale } from "@/lib/constants";
import type { ProductWithMeta } from "@/lib/queries";

export function ProductCard({
  product,
  locale,
}: {
  product: ProductWithMeta;
  locale: Locale;
}) {
  const dict = getDictionary(locale);
  const mode = product.effectiveSaleMode;
  const title = locale === "ar" ? product.nameAr : product.nameEn;
  const short = locale === "ar" ? product.shortAr : product.shortEn;
  const firstImg = product.images[0];
  const href =
    mode === "reference"
      ? localeHref(`/medicines/${product.slug}`, locale)
      : localeHref(`/p/${product.slug}`, locale);

  const cornerFlag =
    mode === "pharmacy_only"
      ? { label: locale === "ar" ? "في الصيدليات" : "Pharmacy Only", green: true }
      : mode === "reference"
      ? { label: locale === "ar" ? "للمتخصصين" : "HCP Only", green: true }
      : product.bestseller
      ? { label: locale === "ar" ? "الأكثر مبيعًا" : "Bestseller", green: false }
      : product.isNew
      ? { label: locale === "ar" ? "جديد" : "New", green: false }
      : null;

  return (
    <article className="vylora-card group flex flex-col bg-[var(--cream-2)] border border-[var(--line)] rounded-[var(--r-sm)] overflow-hidden h-full">
      <Link
        href={href}
        className="relative block aspect-square bg-[var(--sand)]/35 overflow-hidden"
      >
        {firstImg ? (
          <img
            src={`/api/files/${firstImg.fileId}`}
            alt={locale === "ar" ? firstImg.altAr || title : firstImg.altEn || title}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-300 group-hover:-translate-y-0.5"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-[var(--muted)] text-[12px]">
            {product.categoryKickerEn}
          </div>
        )}
        {cornerFlag && (
          <span
            className={`absolute top-3 start-3 px-2.5 py-1 text-[10.5px] font-medium rounded-full leading-none ${
              cornerFlag.green
                ? "bg-[var(--green)] text-[var(--cream-2)]"
                : "bg-[var(--gold-2)] text-[#1C1B18]"
            }`}
          >
            {cornerFlag.label}
          </span>
        )}
      </Link>

      <div className="flex flex-col flex-1 p-5">
        <span
          dir="ltr"
          className="font-caps text-[10px] text-[var(--gold)] mb-1.5 inline-block self-start"
          style={{ letterSpacing: "0.28em" }}
        >
          {product.categoryKickerEn || product.categorySlug.toUpperCase()}
        </span>

        <h3 className="text-[17px] font-bold text-[var(--ink)] leading-[1.45]">
          <Link href={href} className="hover:text-[var(--gold)] transition-colors">
            {title}
          </Link>
        </h3>

        <p className="text-[12.5px] text-[var(--muted)] mt-1 line-clamp-2 min-h-[2.4em]">
          {short}
        </p>

        <div className="mt-auto pt-4 flex flex-col gap-3">
          {mode === "buy" && (
            <>
              <div className="flex items-baseline gap-2.5">
                <Price amount={product.price} locale={locale} size="md" />
                {product.compareAtPrice && product.compareAtPrice > product.price && (
                  <Price
                    amount={product.compareAtPrice}
                    locale={locale}
                    size="sm"
                    strike
                  />
                )}
              </div>
              <AddToCartButton
                productId={product.id}
                disabled={product.stock <= 0}
                label={
                  product.stock <= 0
                    ? dict.common.outOfStock
                    : dict.common.addToCart
                }
                variant="dark"
                className="w-full"
              />
            </>
          )}

          {mode === "pharmacy_only" && (
            <>
              <div className="text-[13px] font-medium text-[var(--green)]">
                {dict.common.availableAtPharmacies}
              </div>
              <Link
                href={`${href}#pharmacies`}
                className="w-full min-h-[44px] px-4 inline-flex items-center justify-center gap-2 border border-dashed border-[var(--green)] text-[var(--green)] text-[13.5px] rounded-[var(--r-sm)] hover:bg-[var(--green)] hover:text-[var(--cream-2)] transition-colors"
              >
                <MapPin className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{dict.common.whereToFind}</span>
              </Link>
              <p className="text-[11px] leading-snug text-[var(--muted)]">
                {dict.product.pharmacyNote}
              </p>
            </>
          )}

          {mode === "reference" && (
            <>
              <div className="text-[12.5px] font-medium text-[var(--green)] flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{dict.common.referenceForHcp}</span>
              </div>
              <Link
                href={href}
                className="w-full min-h-[44px] px-4 inline-flex items-center justify-center gap-2 border border-[var(--goldline)] text-[var(--ink)] text-[13.5px] rounded-[var(--r-sm)] hover:border-[var(--gold)] transition-colors"
              >
                <span>{dict.product.hcpVerifyButton}</span>
              </Link>
            </>
          )}
        </div>
      </div>
    </article>
  );
}
