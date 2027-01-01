import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { Phone, Mail, MapPin, ShieldCheck, Award, FileCheck2, FlaskConical } from "lucide-react";
import { StorefrontShell } from "@/components/layout/StorefrontShell";
import { Eyebrow } from "@/components/ui/SectionHead";
import { PharmacyLocator } from "@/components/pharmacy/PharmacyLocator";
import { AdverseEventForm } from "@/components/forms/AdverseEventForm";
import { CheckoutClient } from "@/components/checkout/CheckoutClient";
import { ApprovalBlock } from "@/components/ui/ApprovalBlock";
import {
  getAllActivePharmacies,
  getContentMap,
  pickBlock,
  getSiteSettings,
  getAllVisibleTeam,
  getPublishedPosts,
  getApprovalById,
} from "@/lib/queries";
import { db } from "@/db";
import { posts } from "@/db/schema";
import { localeHref, formatDate } from "@/lib/format";
import { getDictionary } from "@/i18n";
import type { Locale } from "@/lib/constants";

export async function PharmaciesPageView({ locale }: { locale: Locale }) {
  const list = await getAllActivePharmacies();
  return (
    <StorefrontShell locale={locale}>
      <section className="vylora-section bg-[var(--cream)]">
        <div className="vylora-container">
          <div className="mb-10">
            <Eyebrow>{locale === "ar" ? "شبكة التوزيع" : "Distribution"}</Eyebrow>
            <h1 className="h2-section font-bold mt-3">
              {locale === "ar" ? "محدّد الصيدليات الشريكة" : "Partner Pharmacy Locator"}
            </h1>
          </div>
          <PharmacyLocator
            items={list.map((pharmacy) => ({ pharmacy, availability: "in_stock" }))}
            locale={locale}
          />
        </div>
      </section>
    </StorefrontShell>
  );
}

export async function AboutPageView({ locale }: { locale: Locale }) {
  const homeBlocks = await getContentMap("home");
  const labImgId = pickBlock(homeBlocks, "home.about.labImage", locale, "");
  return (
    <StorefrontShell locale={locale}>
      <section className="vylora-section bg-[var(--cream)]">
        <div className="vylora-container max-w-4xl space-y-8">
          <Eyebrow>{locale === "ar" ? "من نحن" : "About Us"}</Eyebrow>
          <h1 className="h2-section font-bold whitespace-pre-line">
            {pickBlock(homeBlocks, "home.about.title", locale)}
          </h1>
          <p className="text-[16.5px] leading-relaxed text-[var(--ink-2)]">
            {pickBlock(homeBlocks, "home.about.p1", locale)}
          </p>
          <p className="text-[16.5px] leading-relaxed text-[var(--muted)]">
            {pickBlock(homeBlocks, "home.about.p2", locale)}
          </p>
          {labImgId && (
            <figure className="overflow-hidden rounded-[var(--r-sm)] border border-[var(--goldline)]">
              <img
                src={`/api/files/${labImgId}`}
                alt={pickBlock(homeBlocks, "home.about.labCaption", locale)}
                className="w-full aspect-[16/9] object-cover"
                style={{ filter: "sepia(0.34) saturate(0.85)" }}
              />
              <figcaption className="px-4 py-2.5 bg-[var(--ink)] text-[var(--gold-3)] text-[12.5px]">
                {pickBlock(homeBlocks, "home.about.labCaption", locale)}
              </figcaption>
            </figure>
          )}
        </div>
      </section>
    </StorefrontShell>
  );
}

export async function QualityPageView({ locale }: { locale: Locale }) {
  const homeBlocks = await getContentMap("home");
  const cards = [
    { icon: Award, tAr: "تصنيع بمعايير GMP", tEn: "GMP Manufacturing", dAr: "تتبّع كامل لكل تشغيلة في منشآت مرخّصة.", dEn: "Full batch traceability in licensed facilities.", r: "REF. GMP-XXXX" },
    { icon: ShieldCheck, tAr: "إخطار هيئة الدواء", tEn: "EDA Cosmetic Notification", dAr: "إخطار كل مستحضر تجميل قبل طرحه في السوق.", dEn: "Every cosmetic notified before market release.", r: "EDA NOTIFICATION NO." },
    { icon: FileCheck2, tAr: "تسجيل NFSA", tEn: "NFSA Food Supplement Registration", dAr: "مكمّلات غذائية مسجّلة لدى الهيئة القومية لسلامة الغذاء.", dEn: "Registered with National Food Safety Authority.", r: "NFSA REG. NO." },
    { icon: FlaskConical, tAr: "اختبارات الثبات", tEn: "Stability Protocols", dAr: "فحص ثبات وتوافق مع العبوة لكل تركيبة.", dEn: "Compatibility and stability tested per formula.", r: "STABILITY PROTOCOL" },
  ];
  return (
    <StorefrontShell locale={locale}>
      <section className="vylora-section bg-[var(--cream)]">
        <div className="vylora-container space-y-10">
          <div>
            <Eyebrow>{locale === "ar" ? "العلم والجودة" : "Science & Quality"}</Eyebrow>
            <h1 className="h2-section font-bold mt-3 whitespace-pre-line">
              {pickBlock(homeBlocks, "home.quality.title", locale)}
            </h1>
            <p className="mt-3 text-[15.5px] text-[var(--muted)]">
              {pickBlock(homeBlocks, "home.quality.lead", locale)}
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {cards.map((c) => {
              const Icon = c.icon;
              return (
                <div key={c.r} className="p-7 bg-[var(--cream-2)] border border-[var(--line)] rounded-[var(--r-sm)] space-y-3">
                  <Icon className="w-6 h-6 text-[var(--gold)]" />
                  <h2 className="text-[20px] font-bold">{locale === "ar" ? c.tAr : c.tEn}</h2>
                  <p className="text-[14.5px] text-[var(--muted)]">{locale === "ar" ? c.dAr : c.dEn}</p>
                  <div dir="ltr" className="font-mono text-[12px] text-[var(--gold)] pt-2 border-t border-[var(--line)]">{c.r}</div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </StorefrontShell>
  );
}

export async function TeamPageView({ locale }: { locale: Locale }) {
  const members = await getAllVisibleTeam();
  const advisory = members.filter((m) => m.advisory);
  const staff = members.filter((m) => !m.advisory);
  return (
    <StorefrontShell locale={locale}>
      <section className="vylora-section bg-[var(--cream)]">
        <div className="vylora-container space-y-14">
          <div>
            <Eyebrow>{locale === "ar" ? "الفريق العلمي" : "Scientific Team"}</Eyebrow>
            <h1 className="h2-section font-bold mt-3">
              {locale === "ar" ? "الهيئة العلمية الاستشارية" : "Scientific Advisory Board"}
            </h1>
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {advisory.map((m) => (
                <div key={m.id} className="bg-[var(--cream-2)] border border-[var(--line)] p-6 rounded-[var(--r-sm)] text-center">
                  <div className="w-16 h-16 mx-auto rounded-full border border-[var(--gold)] bg-[var(--gold-4)]/40 flex items-center justify-center text-[22px] font-bold text-[var(--gold)] mb-4">
                    {(locale === "ar" ? m.nameAr : m.nameEn).replace(/^د\.\s*|^Dr\.\s*/i, "").charAt(0)}
                  </div>
                  <h2 className="text-[16px] font-bold">{locale === "ar" ? m.nameAr : m.nameEn}</h2>
                  <div className="text-[12.5px] text-[var(--gold)] mt-1">{locale === "ar" ? m.roleAr : m.roleEn}</div>
                  <p className="mt-3 pt-3 border-t border-[var(--line)] text-[12.5px] text-[var(--muted)]">
                    {locale === "ar" ? m.credentialsAr : m.credentialsEn}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {staff.length > 0 && (
            <div className="pt-10 border-t border-[var(--goldline)]">
              <h2 className="text-[24px] font-bold mb-6">
                {locale === "ar" ? "فريق العمليات واليقظة الدوائية" : "Operations & Safety Team"}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {staff.map((m) => (
                  <div key={m.id} className="bg-[var(--cream-2)] border border-[var(--line)] p-6 rounded-[var(--r-sm)]">
                    <h3 className="text-[17px] font-bold">{locale === "ar" ? m.nameAr : m.nameEn}</h3>
                    <div className="text-[13px] text-[var(--gold)] mt-1">{locale === "ar" ? m.roleAr : m.roleEn}</div>
                    <p className="mt-2 text-[13.5px] text-[var(--muted)]">{locale === "ar" ? m.credentialsAr : m.credentialsEn}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </StorefrontShell>
  );
}

export async function JournalListView({ locale }: { locale: Locale }) {
  const list = await getPublishedPosts();
  return (
    <StorefrontShell locale={locale}>
      <section className="vylora-section bg-[var(--cream)]">
        <div className="vylora-container">
          <Eyebrow>{locale === "ar" ? "المجلة" : "Journal"}</Eyebrow>
          <h1 className="h2-section font-bold mt-3 mb-10">
            {locale === "ar" ? "ملاحظات من المختبر" : "Notes from the Lab"}
          </h1>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {list.map((post) => (
              <Link
                key={post.id}
                href={localeHref(`/journal/${post.slug}`, locale)}
                className="vylora-card bg-[var(--cream-2)] border border-[var(--line)] rounded-[var(--r-sm)] overflow-hidden flex flex-col"
              >
                <div className="aspect-[16/10] bg-[var(--sand)]/40">
                  {post.coverId && (
                    <img src={`/api/files/${post.coverId}`} alt={locale === "ar" ? post.titleAr : post.titleEn} className="w-full h-full object-cover" />
                  )}
                </div>
                <div className="p-6 flex flex-col flex-1">
                  <span className="text-[11px] text-[var(--gold)] mb-2">{locale === "ar" ? post.categoryAr : post.categoryEn}</span>
                  <h2 className="text-[19px] font-bold">{locale === "ar" ? post.titleAr : post.titleEn}</h2>
                  <p className="mt-2 text-[13.5px] text-[var(--muted)]">{locale === "ar" ? post.excerptAr : post.excerptEn}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </StorefrontShell>
  );
}

export async function JournalDetailView({ locale, slug }: { locale: Locale; slug: string }) {
  const [post] = await db.select().from(posts).where(eq(posts.slug, slug)).limit(1);
  if (!post || post.status !== "published") notFound();
  const body = (locale === "ar" ? post.bodyAr : post.bodyEn).split("\n\n");
  return (
    <StorefrontShell locale={locale}>
      <article className="vylora-section bg-[var(--cream)]">
        <div className="vylora-container max-w-3xl space-y-6">
          <span className="text-[12px] text-[var(--gold)] font-medium">
            {locale === "ar" ? post.categoryAr : post.categoryEn}
            {post.publishedAt && ` · ${formatDate(post.publishedAt, locale)}`}
          </span>
          <h1 className="h2-section font-bold">{locale === "ar" ? post.titleAr : post.titleEn}</h1>
          {post.coverId && (
            <img src={`/api/files/${post.coverId}`} alt={locale === "ar" ? post.titleAr : post.titleEn} className="w-full aspect-[16/9] object-cover rounded-[var(--r-sm)] border border-[var(--line)]" />
          )}
          <div className="space-y-4 text-[16px] leading-relaxed text-[var(--ink-2)]">
            {body.map((para, i) => (
              <p key={i}>{para}</p>
            ))}
          </div>
        </div>
      </article>
    </StorefrontShell>
  );
}

export async function ContactPageView({ locale }: { locale: Locale }) {
  const settings = await getSiteSettings();
  return (
    <StorefrontShell locale={locale}>
      <section className="vylora-section bg-[var(--cream)]">
        <div className="vylora-container max-w-3xl space-y-8">
          <Eyebrow>{locale === "ar" ? "تواصل معنا" : "Contact"}</Eyebrow>
          <h1 className="h2-section font-bold">
            {locale === "ar" ? "عندنا سؤال؟ عندنا إجابة موثّقة." : "Questions? Documented answers."}
          </h1>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-5 bg-[var(--cream-2)] border border-[var(--line)] rounded-[var(--r-sm)] space-y-2">
              <MapPin className="w-5 h-5 text-[var(--gold)]" />
              <div className="text-[13.5px]">{locale === "ar" ? settings.addressAr : settings.addressEn}</div>
            </div>
            <div className="p-5 bg-[var(--cream-2)] border border-[var(--line)] rounded-[var(--r-sm)] space-y-2">
              <Phone className="w-5 h-5 text-[var(--gold)]" />
              <div dir="ltr" className="font-mono text-[13.5px] text-start">{settings.phone}</div>
              <div className="text-[12px] text-[var(--muted)]">{locale === "ar" ? settings.phoneHoursAr : settings.phoneHoursEn}</div>
            </div>
            <div className="p-5 bg-[var(--cream-2)] border border-[var(--line)] rounded-[var(--r-sm)] space-y-2">
              <Mail className="w-5 h-5 text-[var(--gold)]" />
              <div dir="ltr" className="font-mono text-[13.5px] text-start">{settings.email}</div>
            </div>
          </div>
          <p className="text-[14px] text-[var(--muted)]">
            {locale === "ar"
              ? "كل شكوى تُسجَّل برقم متابعة وتُغلق بردّ مكتوب. للإبلاغ عن أثر جانبي أو شكوى جودة استخدم "
              : "Every complaint is logged with a tracking number. To report an adverse event, use "}
            <Link href={localeHref("/report-adverse-event", locale)} className="underline text-[var(--gold)]">
              {locale === "ar" ? "نموذج اليقظة الدوائية" : "the pharmacovigilance form"}
            </Link>
            .
          </p>
        </div>
      </section>
    </StorefrontShell>
  );
}

export async function AdverseEventPageView({ locale }: { locale: Locale }) {
  return (
    <StorefrontShell locale={locale}>
      <section className="vylora-section bg-[var(--cream)]">
        <div className="vylora-container max-w-3xl space-y-6">
          <Eyebrow>{locale === "ar" ? "اليقظة الدوائية" : "Pharmacovigilance"}</Eyebrow>
          <h1 className="h2-section font-bold">
            {locale === "ar" ? "الإبلاغ عن أثر جانبي أو شكوى جودة" : "Report an Adverse Event"}
          </h1>
          <p className="text-[14.5px] text-[var(--muted)]">
            {locale === "ar"
              ? "يصل بلاغك مباشرة إلى مسؤول السلامة الدوائية ويُخصَّص له رقم متابعة فوري."
              : "Your report goes directly to our Pharmacovigilance Officer with an immediate tracking code."}
          </p>
          <AdverseEventForm locale={locale} />
        </div>
      </section>
    </StorefrontShell>
  );
}

export async function LegalPageView({
  locale,
  slug,
}: {
  locale: Locale;
  slug: "terms" | "privacy" | "returns" | "shipping";
}) {
  const dict = getDictionary(locale);
  const legalBlocks = await getContentMap("legal");
  const titles: Record<typeof slug, string> = {
    terms: dict.footer.terms,
    privacy: dict.footer.privacy,
    returns: dict.footer.returns,
    shipping: dict.footer.shipping,
  };
  const body = pickBlock(legalBlocks, `legal.${slug}`, locale, "").split("\n\n");
  return (
    <StorefrontShell locale={locale}>
      <section className="vylora-section bg-[var(--cream)]">
        <div className="vylora-container max-w-3xl space-y-6">
          <Eyebrow>{dict.footer.legal}</Eyebrow>
          <h1 className="h2-section font-bold">{titles[slug]}</h1>
          <div className="space-y-4 text-[16px] leading-relaxed text-[var(--ink-2)] bg-[var(--cream-2)] border border-[var(--line)] p-8 rounded-[var(--r-sm)]">
            {body.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
        </div>
      </section>
    </StorefrontShell>
  );
}

export async function CheckoutPageView({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const settings = await getSiteSettings();
  return (
    <StorefrontShell locale={locale}>
      <section className="vylora-section bg-[var(--cream)]">
        <div className="vylora-container">
          <h1 className="h2-section font-bold mb-8">{dict.checkout.title}</h1>
          <CheckoutClient
            locale={locale}
            freeShippingThreshold={settings.freeShippingThreshold}
            shippingOverrides={settings.shippingOverrides}
            codNote={locale === "ar" ? settings.codNoteAr : settings.codNoteEn}
          />
        </div>
      </section>
    </StorefrontShell>
  );
}

export async function ApprovalRecordView({
  locale,
  id,
}: {
  locale: Locale;
  id: string;
}) {
  const approval = await getApprovalById(id);
  if (!approval) notFound();
  return (
    <StorefrontShell locale={locale}>
      <section className="vylora-section bg-[var(--cream)]">
        <div className="vylora-container max-w-2xl space-y-6">
          <Eyebrow>{locale === "ar" ? "سجل موافقة دعائية" : "Approval Record"}</Eyebrow>
          <h1 className="h2-section font-bold">{approval.number}</h1>
          <ApprovalBlock approval={approval} locale={locale} />
          <div className="bg-[var(--cream-2)] border border-[var(--line)] rounded-[var(--r-sm)] p-6 space-y-3 text-[14.5px]">
            <div><strong>{locale === "ar" ? "الجهة المُصدِرة:" : "Issuer:"}</strong> {approval.issuer}</div>
            <div><strong>{locale === "ar" ? "سارية من:" : "Valid from:"}</strong> <span dir="ltr" className="font-mono">{approval.validFrom}</span></div>
            <div><strong>{locale === "ar" ? "صالحة حتى:" : "Valid until:"}</strong> <span dir="ltr" className="font-mono">{approval.validUntil}</span></div>
            {approval.note && <p className="pt-2 text-[var(--muted)]">{approval.note}</p>}
          </div>
        </div>
      </section>
    </StorefrontShell>
  );
}
