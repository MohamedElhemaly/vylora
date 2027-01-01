import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ShieldCheck, Award, RotateCcw, MapPin } from "lucide-react";
import { StorefrontShell } from "@/components/layout/StorefrontShell";
import { ProductGallery } from "@/components/product/ProductGallery";
import { BuyBox } from "@/components/product/BuyBox";
import { Price } from "@/components/ui/Price";
import { Accordion } from "@/components/ui/Accordion";
import { SaleModeBadge } from "@/components/ui/SaleModeBadge";
import { ApprovalBlock } from "@/components/ui/ApprovalBlock";
import { PharmacyLocator } from "@/components/pharmacy/PharmacyLocator";
import {
  getProductBySlug,
  getPharmaciesForProduct,
  getApprovalById,
} from "@/lib/queries";
import { localeHref } from "@/lib/format";
import { getDictionary } from "@/i18n";
import type { Locale } from "@/lib/constants";

export async function ProductDetailView({
  locale,
  slug,
}: {
  locale: Locale;
  slug: string;
}) {
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const mode = product.effectiveSaleMode;
  if (mode === "reference") {
    redirect(localeHref(`/medicines/${product.slug}`, locale));
  }

  const dict = getDictionary(locale);
  const title = locale === "ar" ? product.nameAr : product.nameEn;
  const short = locale === "ar" ? product.shortAr : product.shortEn;
  const desc = locale === "ar" ? product.descriptionAr : product.descriptionEn;
  const usage = locale === "ar" ? product.usageAr : product.usageEn;
  const ingredients =
    locale === "ar" ? product.ingredientsAr : product.ingredientsEn;
  const catName = locale === "ar" ? product.categoryNameAr : product.categoryNameEn;

  const [pharmacies, approval] = await Promise.all([
    mode === "pharmacy_only" ? getPharmaciesForProduct(product.id) : Promise.resolve([]),
    product.isPromotional && product.promoApprovalId
      ? getApprovalById(product.promoApprovalId)
      : Promise.resolve(null),
  ]);

  // Structured data strictly ONLY for `buy` products
  const jsonLd =
    mode === "buy"
      ? {
          "@context": "https://schema.org",
          "@type": "Product",
          name: title,
          sku: product.sku,
          description: desc || short,
          brand: { "@type": "Brand", name: "VYLORA PHARMA" },
          offers: {
            "@type": "Offer",
            priceCurrency: "EGP",
            price: product.price,
            availability:
              product.stock > 0
                ? "https://schema.org/InStock"
                : "https://schema.org/OutOfStock",
          },
        }
      : null;

  const trustCells = [
    product.edaNotificationNo
      ? {
          icon: ShieldCheck,
          title: dict.product.trustEda,
          value: `EDA ${product.edaNotificationNo}`,
        }
      : product.nfsaRegNo
      ? {
          icon: ShieldCheck,
          title: dict.product.trustNfsa,
          value: `NFSA ${product.nfsaRegNo}`,
        }
      : null,
    product.gmpRef
      ? {
          icon: Award,
          title: dict.product.trustGmp,
          value: `REF. ${product.gmpRef}`,
        }
      : null,
    mode === "buy"
      ? {
          icon: RotateCcw,
          title: dict.product.trustReturn,
          value: "LAW 181/2018",
        }
      : null,
  ].filter(Boolean) as { icon: typeof ShieldCheck; title: string; value: string }[];

  const accordionItems = [
    desc
      ? { id: "desc", title: dict.product.fullDescription, content: <p>{desc}</p> }
      : null,
    usage
      ? { id: "usage", title: dict.product.usage, content: <p>{usage}</p> }
      : null,
    ingredients
      ? {
          id: "ingredients",
          title: dict.product.ingredients,
          content: (
            <p dir="ltr" className="font-mono text-[12.5px] leading-relaxed">
              {ingredients}
            </p>
          ),
        }
      : null,
    mode === "buy"
      ? {
          id: "shipping",
          title: dict.product.shippingReturns,
          content: (
            <p>
              {locale === "ar"
                ? "الشحن إلى جميع محافظات مصر خلال ٢٤–٤٨ ساعة عمل بعد التأكيد الهاتفي. يحق لك الإرجاع خلال ١٤ يومًا للمنتجات غير المفتوحة وفق قانون حماية المستهلك ١٨١ لسنة ٢٠١٨."
                : "Ships across all 27 governorates within 24–48 business hours after confirmation. Unopened products may be returned within 14 days under Law 181/2018."}
            </p>
          ),
        }
      : null,
  ].filter(Boolean) as { id: string; title: string; content: React.ReactNode }[];

  return (
    <StorefrontShell locale={locale}>
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}

      <section className="py-8 lg:py-14 bg-[var(--cream)]">
        <div className="vylora-container">
          {/* Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            className="text-[12.5px] text-[var(--muted)] flex flex-wrap items-center gap-2 mb-8"
          >
            <Link href={localeHref("/", locale)} className="hover:text-[var(--gold)]">
              {dict.nav.home}
            </Link>
            <span>/</span>
            <Link
              href={localeHref(`/c/${product.categorySlug}`, locale)}
              className="hover:text-[var(--gold)]"
            >
              {catName}
            </Link>
            <span>/</span>
            <span className="text-[var(--ink)]">{title}</span>
          </nav>

          {/* Main Grid: 560px gallery + info, 58px gap */}
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,560px)_1fr] gap-10 lg:gap-[58px] items-start">
            <ProductGallery images={product.images} altFallback={title} />

            <div className="flex flex-col gap-5 max-w-[560px]">
              <div className="flex flex-wrap items-center gap-3">
                <span
                  dir="ltr"
                  className="font-caps text-[11px] text-[var(--gold)]"
                  style={{ letterSpacing: "0.28em" }}
                >
                  {product.categoryKickerEn} · {locale === "ar" ? product.categoryNameAr : product.categoryNameEn}
                </span>
                <SaleModeBadge mode={mode} locale={locale} />
              </div>

              <h1 className="text-[30px] lg:text-[36px] font-bold text-[var(--ink)] leading-[1.3]">
                {title}
              </h1>

              {short && (
                <p className="text-[14.5px] text-[var(--muted)]">{short}</p>
              )}

              {mode === "buy" ? (
                <>
                  <div className="pt-2 flex flex-col gap-1">
                    <div className="flex items-baseline gap-3">
                      <Price amount={product.price} locale={locale} size="lg" />
                      {product.compareAtPrice &&
                        product.compareAtPrice > product.price && (
                          <Price
                            amount={product.compareAtPrice}
                            locale={locale}
                            size="md"
                            strike
                          />
                        )}
                    </div>
                    <p className="text-[12px] text-[var(--muted)]">
                      {dict.product.taxLine}
                    </p>
                  </div>

                  {desc && (
                    <p className="text-[14.5px] text-[var(--ink-2)] leading-relaxed">
                      {desc}
                    </p>
                  )}

                  <BuyBox
                    productId={product.id}
                    price={product.price}
                    stock={product.stock}
                    locale={locale}
                  />
                </>
              ) : (
                <div className="p-5 bg-[var(--cream-2)] border border-[var(--goldline)] rounded-[var(--r-sm)] space-y-3">
                  <div className="text-[18px] font-bold text-[var(--green)]">
                    {dict.common.availableAtPharmacies}
                  </div>
                  <p className="text-[13.5px] text-[var(--muted)] leading-relaxed">
                    {dict.product.pharmacyNote}
                  </p>
                  <a
                    href="#pharmacies"
                    className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 w-full border border-dashed border-[var(--green)] text-[var(--green)] rounded-[var(--r-sm)] hover:bg-[var(--green)] hover:text-[var(--cream-2)] transition-colors text-[14px] font-medium"
                  >
                    <MapPin className="w-4 h-4" />
                    <span>{dict.common.whereToFind}</span>
                  </a>
                </div>
              )}

              {approval && (
                <ApprovalBlock approval={approval} locale={locale} />
              )}

              {accordionItems.length > 0 && (
                <div className="pt-2">
                  <Accordion items={accordionItems} defaultOpenId={accordionItems[0].id} />
                </div>
              )}

              {trustCells.length > 0 && (
                <div
                  className={`grid grid-cols-1 sm:grid-cols-${trustCells.length} gap-3 pt-4`}
                >
                  {trustCells.map((cell) => {
                    const Icon = cell.icon;
                    return (
                      <div
                        key={cell.title}
                        className="p-3.5 bg-[var(--cream-2)] border border-[var(--line)] rounded-[var(--r-sm)] flex flex-col gap-1"
                      >
                        <Icon className="w-4 h-4 text-[var(--gold)]" aria-hidden="true" />
                        <div className="text-[12px] font-medium text-[var(--ink)]">
                          {cell.title}
                        </div>
                        <div
                          dir="ltr"
                          className="text-[10.5px] font-mono text-[var(--muted)] truncate"
                        >
                          {cell.value}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {mode === "pharmacy_only" && pharmacies.length > 0 && (
            <div className="mt-16 pt-12 border-t border-[var(--goldline)]">
              <PharmacyLocator items={pharmacies} locale={locale} />
            </div>
          )}
        </div>
      </section>
    </StorefrontShell>
  );
}
