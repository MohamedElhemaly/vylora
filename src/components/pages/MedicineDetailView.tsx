import Link from "next/link";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { ulid } from "ulid";
import { Lock, AlertCircle, MapPin } from "lucide-react";
import { StorefrontShell } from "@/components/layout/StorefrontShell";
import { ProductGallery } from "@/components/product/ProductGallery";
import { PharmacyLocator } from "@/components/pharmacy/PharmacyLocator";
import { HcpGateClient } from "@/components/forms/HcpGateClient";
import { getCurrentHcp } from "@/lib/auth";
import { getProductBySlug, getPharmaciesForProduct } from "@/lib/queries";
import { db } from "@/db";
import { hcpAccessLog } from "@/db/schema";
import { localeHref } from "@/lib/format";
import { getDictionary } from "@/i18n";
import type { Locale } from "@/lib/constants";

export async function MedicineDetailView({
  locale,
  slug,
}: {
  locale: Locale;
  slug: string;
}) {
  const product = await getProductBySlug(slug);
  if (!product || product.effectiveSaleMode !== "reference") notFound();

  const dict = getDictionary(locale);
  const hcp = await getCurrentHcp();
  const title = locale === "ar" ? product.nameAr : product.nameEn;

  if (hcp) {
    const hdrs = await headers();
    await db.insert(hcpAccessLog).values({
      id: ulid(),
      hcpAccountId: hcp.id,
      path: localeHref(`/medicines/${slug}`, locale),
      ip: hdrs.get("x-forwarded-for") || "",
    });
  }

  const pharmacies = hcp ? await getPharmaciesForProduct(product.id) : [];

  return (
    <StorefrontShell locale={locale}>
      <section className="py-8 lg:py-14 bg-[var(--cream)]">
        <div className="vylora-container">
          {/* Mandatory green gate panel */}
          <div className="mb-8 p-5 bg-[var(--green)] text-[var(--cream-2)] rounded-[var(--r-sm)] border border-[var(--gold)]/35 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <Lock className="w-5 h-5 text-[var(--gold-3)] mt-0.5 shrink-0" />
              <div>
                <div className="font-bold text-[15.5px]">
                  {dict.product.hcpGateTitle}
                </div>
                <p className="text-[13px] text-[var(--cream-2)]/80 mt-1 max-w-2xl">
                  {dict.product.hcpGateBody}
                </p>
              </div>
            </div>
            {!hcp && (
              <span className="px-3.5 py-2 rounded-[var(--r-sm)] border border-[var(--gold-3)]/50 text-[var(--gold-3)] text-[12.5px] shrink-0">
                {dict.product.hcpVerifyButton}
              </span>
            )}
          </div>

          {!hcp ? (
            <HcpGateClient locale={locale} />
          ) : (
            <>
              <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,480px)_1fr] gap-10 lg:gap-[58px] items-start">
                <ProductGallery images={product.images} altFallback={title} />

                <div className="space-y-6">
                  <div>
                    <span
                      dir="ltr"
                      className="font-caps text-[11px] text-[var(--gold)]"
                      style={{ letterSpacing: "0.28em" }}
                    >
                      MEDICINES · Rx
                    </span>
                    <h1 className="text-[30px] lg:text-[36px] font-bold text-[var(--ink)] mt-2">
                      {title}
                    </h1>
                  </div>

                  {/* Replaces price row — NO price, NO cart */}
                  <div className="p-4 bg-[var(--cream-3)] border border-[var(--goldline)] rounded-[var(--r-sm)]">
                    <div className="text-[17px] font-bold text-[var(--green)]">
                      {dict.common.availableAtPharmacies}
                    </div>
                    <div className="text-[12.5px] text-[var(--muted)] mt-1">
                      {dict.product.hcpNoPrice}
                    </div>
                  </div>

                  {/* Reference data table replaces buy row */}
                  <div className="border border-[var(--line)] rounded-[var(--r-sm)] bg-[var(--cream-2)] overflow-hidden">
                    <table className="w-full text-[14px]">
                      <tbody className="divide-y divide-[var(--line)]">
                        {[
                          { label: dict.product.dosageForm, val: product.dosageForm },
                          { label: dict.product.strength, val: product.strength, ltr: true },
                          { label: dict.product.manufacturer, val: product.manufacturer, ltr: true },
                          { label: dict.product.regNo, val: product.edaNotificationNo, ltr: true },
                          { label: dict.product.schedule, val: product.schedule },
                        ].map((row) => (
                          <tr key={row.label}>
                            <th className="px-4 py-3.5 text-start font-medium text-[var(--muted)] bg-[var(--cream-3)]/45 w-[42%]">
                              {row.label}
                            </th>
                            <td className="px-4 py-3.5 text-[var(--ink)] font-medium">
                              {row.ltr ? (
                                <span dir="ltr" className="font-mono text-[13px]">
                                  {row.val}
                                </span>
                              ) : (
                                row.val
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <a
                    href="#pharmacies"
                    className="w-full min-h-[48px] px-5 inline-flex items-center justify-center gap-2 border border-[var(--goldline)] rounded-[var(--r-sm)] text-[var(--ink)] hover:border-[var(--gold)] text-[14px] font-medium"
                  >
                    <MapPin className="w-4 h-4 text-[var(--gold)]" />
                    <span>
                      {locale === "ar"
                        ? "أين أجده؟ محدد الصيدليات"
                        : "Where to find it? Pharmacy Locator"}
                    </span>
                  </a>

                  <Link
                    href={localeHref("/report-adverse-event", locale)}
                    className="flex items-center gap-2.5 p-4 border border-[var(--line)] bg-[var(--cream-2)] rounded-[var(--r-sm)] text-[13.5px] text-[var(--green)] hover:border-[var(--gold)]"
                  >
                    <AlertCircle className="w-4 h-4 text-[var(--gold)] shrink-0" />
                    <span>{dict.product.reportAdverse}</span>
                  </Link>
                </div>
              </div>

              <div className="mt-16 pt-12 border-t border-[var(--goldline)]">
                <PharmacyLocator items={pharmacies} locale={locale} />
              </div>
            </>
          )}
        </div>
      </section>
    </StorefrontShell>
  );
}
