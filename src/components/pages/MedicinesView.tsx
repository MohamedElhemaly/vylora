import Link from "next/link";
import { headers } from "next/headers";
import { ulid } from "ulid";
import { Lock, ArrowRight } from "lucide-react";
import { StorefrontShell } from "@/components/layout/StorefrontShell";
import { Eyebrow } from "@/components/ui/SectionHead";
import { HcpGateClient } from "@/components/forms/HcpGateClient";
import { getCurrentHcp } from "@/lib/auth";
import { getPublishedProducts } from "@/lib/queries";
import { db } from "@/db";
import { hcpAccessLog } from "@/db/schema";
import { localeHref } from "@/lib/format";
import type { Locale } from "@/lib/constants";

export async function MedicinesView({ locale }: { locale: Locale }) {
  const hcp = await getCurrentHcp();
  const hdrs = await headers();

  if (hcp) {
    await db.insert(hcpAccessLog).values({
      id: ulid(),
      hcpAccountId: hcp.id,
      path: localeHref("/medicines", locale),
      ip: hdrs.get("x-forwarded-for") || "",
    });
  }

  const medicines = hcp
    ? await getPublishedProducts({ modes: ["reference"] })
    : [];

  return (
    <StorefrontShell locale={locale}>
      <section className="vylora-section bg-[var(--cream)]">
        <div className="vylora-container">
          <div className="mb-10 max-w-2xl">
            <Eyebrow>
              {locale === "ar" ? "كتالوج مرجعي" : "Reference Catalogue"}
            </Eyebrow>
            <h1 className="h2-section font-bold mt-3 text-[var(--ink)]">
              {locale === "ar"
                ? "الأدوية — بوابة المتخصصين الصحيين"
                : "Medicines — HCP Portal"}
            </h1>
            <p className="mt-3 text-[15px] text-[var(--muted)] leading-relaxed">
              {locale === "ar"
                ? "صفحات مرجعية فقط بدون أسعار وبدون سلة شراء، وفق قانون الصيدلة ١٢٧ لسنة ١٩٥٥ وقواعد هيئة الدواء المصرية."
                : "Reference pages only — no prices and no shopping cart — in compliance with Egyptian Pharmacy Law 127/1955."}
            </p>
          </div>

          {!hcp ? (
            <HcpGateClient locale={locale} />
          ) : (
            <div className="space-y-8">
              <div className="p-4 bg-[var(--green)] text-[var(--cream-2)] rounded-[var(--r-sm)] flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 text-[14px]">
                  <Lock className="w-4 h-4 text-[var(--gold-3)]" />
                  <span>
                    {locale === "ar" ? "مرحبًا،" : "Welcome,"} <strong>{hcp.name}</strong> ·{" "}
                    <span dir="ltr" className="font-mono text-[12.5px] text-[var(--gold-3)]">
                      {hcp.licenseNo}
                    </span>
                  </span>
                </div>
                <form action="/api/hcp/logout" method="POST">
                  <button
                    type="submit"
                    className="text-[12.5px] underline text-[var(--gold-3)] cursor-pointer"
                  >
                    {locale === "ar" ? "تسجيل الخروج" : "Sign Out"}
                  </button>
                </form>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {medicines.map((med) => (
                  <Link
                    key={med.id}
                    href={localeHref(`/medicines/${med.slug}`, locale)}
                    className="vylora-card group bg-[var(--cream-2)] border border-[var(--line)] rounded-[var(--r-sm)] overflow-hidden flex flex-col"
                  >
                    <div className="aspect-square bg-[var(--green)]">
                      {med.images[0] && (
                        <img
                          src={`/api/files/${med.images[0].fileId}`}
                          alt={locale === "ar" ? med.nameAr : med.nameEn}
                          className="w-full h-full object-cover"
                        />
                      )}
                    </div>
                    <div className="p-5 flex flex-col flex-1 gap-2">
                      <span
                        dir="ltr"
                        className="font-mono text-[11px] text-[var(--gold)]"
                      >
                        {med.edaNotificationNo}
                      </span>
                      <h2 className="text-[18px] font-bold text-[var(--ink)] group-hover:text-[var(--gold)]">
                        {locale === "ar" ? med.nameAr : med.nameEn}
                      </h2>
                      <p className="text-[13px] text-[var(--muted)]">
                        {med.dosageForm} · <span dir="ltr">{med.strength}</span>
                      </p>
                      <span className="mt-auto pt-3 inline-flex items-center gap-1.5 text-[13px] font-medium text-[var(--green)]">
                        <span>
                          {locale === "ar" ? "عرض البيانات المرجعية" : "View Reference Sheet"}
                        </span>
                        <ArrowRight className="w-4 h-4 icon-arrow" />
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </StorefrontShell>
  );
}
