import Link from "next/link";
import {
  Check,
  Lock,
  ArrowRight,
  ShieldCheck,
  FileCheck2,
  Award,
  FlaskConical,
  Phone,
  Mail,
  MapPin,
  AlertCircle,
} from "lucide-react";
import { StorefrontShell } from "@/components/layout/StorefrontShell";
import { Eyebrow, SectionHead } from "@/components/ui/SectionHead";
import { ButtonLink } from "@/components/ui/Button";
import { HeroVisual } from "@/components/ui/HeroVisual";
import { ProductCard } from "@/components/ui/ProductCard";
import { SaleModeBadge } from "@/components/ui/SaleModeBadge";
import { ApprovalBlock } from "@/components/ui/ApprovalBlock";
import {
  getSiteSettings,
  getContentMap,
  pickBlock,
  getVisibleCategories,
  getPublishedProducts,
  getActiveBanner,
  getAdvisoryTeam,
  getPublishedPosts,
} from "@/lib/queries";
import { localeHref, formatNumber } from "@/lib/format";
import { getDictionary } from "@/i18n";
import type { Locale } from "@/lib/constants";

export async function HomePageView({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const [
    settings,
    homeBlocks,
    categories,
    featuredProducts,
    campaignData,
    advisoryTeam,
    journalPosts,
  ] = await Promise.all([
    getSiteSettings(),
    getContentMap("home"),
    getVisibleCategories(),
    getPublishedProducts({ featuredOnly: true, limit: 4 }),
    getActiveBanner("home_campaign"),
    getAdvisoryTeam(),
    getPublishedPosts(3),
  ]);

  const stats = [
    {
      value: settings.stat1Value,
      label: locale === "ar" ? settings.stat1LabelAr : settings.stat1LabelEn,
    },
    {
      value: settings.stat2Value,
      label: locale === "ar" ? settings.stat2LabelAr : settings.stat2LabelEn,
    },
    {
      value: settings.stat3Value,
      label: locale === "ar" ? settings.stat3LabelAr : settings.stat3LabelEn,
    },
    {
      value: settings.stat4Value,
      label: locale === "ar" ? settings.stat4LabelAr : settings.stat4LabelEn,
    },
  ];

  const labImgId = pickBlock(homeBlocks, "home.about.labImage", locale, "");

  const qualityCells = [
    {
      icon: Award,
      title: locale === "ar" ? "تصنيع بمعايير GMP" : "GMP Manufacturing",
      desc:
        locale === "ar"
          ? "كل دفعة تُنتج في منشأة مرخّصة، مع سجل تتبّع لكل تشغيلة."
          : "Every batch is produced in a licensed facility with full traceability.",
      ref: "REF. GMP-XXXX",
    },
    {
      icon: ShieldCheck,
      title: locale === "ar" ? "إخطار كل مستحضر" : "EDA Notification",
      desc:
        locale === "ar"
          ? "كل مستحضر تجميل مُخطَر في قاعدة بيانات هيئة الدواء قبل التداول."
          : "Every cosmetic product is notified in the EDA database prior to release.",
      ref: "EDA NOTIFICATION NO.",
    },
    {
      icon: FileCheck2,
      title: locale === "ar" ? "مسجّل لدى NFSA" : "NFSA Registered",
      desc:
        locale === "ar"
          ? "المكمّلات الغذائية مسجّلة لدى الهيئة القومية لسلامة الغذاء."
          : "Food supplements are registered with the National Food Safety Authority.",
      ref: "NFSA REG. NO.",
    },
    {
      icon: FlaskConical,
      title: locale === "ar" ? "فحص ثبات" : "Stability Testing",
      desc:
        locale === "ar"
          ? "اختبارات ثبات وتوافق لكل تركيبة قبل الطرح وبعد التعديل."
          : "Stability and compatibility checks before launch and after any update.",
      ref: "STABILITY PROTOCOL",
    },
  ];

  const timeline =
    locale === "ar"
      ? [
          { year: "٢٠١٩", text: "التأسيس وأول ثلاث تركيبات" },
          { year: "٢٠٢١", text: "أول خط تصنيع معتمد" },
          { year: "٢٠٢٣", text: "التوزيع في ٦٨٠ صيدلية" },
          { year: "٢٠٢٦", text: "منصة البيع المباشر" },
        ]
      : [
          { year: "2019", text: "Founded with first three formulas" },
          { year: "2021", text: "First certified manufacturing line" },
          { year: "2023", text: "Distributed in 680 pharmacies" },
          { year: "2026", text: "Direct-to-consumer platform" },
        ];

  const rxSteps =
    locale === "ar"
      ? [
          {
            n: "١",
            title: "ابحث بالاسم العلمي أو التجاري",
            body: "بيانات مرجعية: الشكل الدوائي، التركيز، الشركة المصنّعة، ورقم التسجيل.",
          },
          {
            n: "٢",
            title: "اعرف أقرب صيدلية يتوفر فيها",
            body: "محدّد الصيدليات يعمل بالموقع والمحافظة، ويظهر حالة التوفر لا السعر.",
          },
          {
            n: "٣",
            title: "استشر الصيدلي أو الطبيب",
            body: "لا استشارة عن بُعد ولا توصية دوائية على الموقع. القرار لمن يحمل الترخيص.",
          },
        ]
      : [
          {
            n: "1",
            title: "Search by generic or brand name",
            body: "Reference data only: dosage form, strength, manufacturer, and registration number.",
          },
          {
            n: "2",
            title: "Find the nearest partner pharmacy",
            body: "Filter branches by governorate showing availability status, never a price.",
          },
          {
            n: "3",
            title: "Consult your pharmacist or physician",
            body: "No tele-consultation or medical recommendation on this site. Licensed professionals decide.",
          },
        ];

  const legalSlot =
    locale === "ar" ? settings.legalPolicySlotAr : settings.legalPolicySlotEn;

  return (
    <StorefrontShell locale={locale}>
      {/* 7.3 Hero */}
      <section className="bg-[var(--cream)] border-b border-[var(--goldline)] reveal-section">
        <div className="vylora-container py-10 lg:py-20 grid grid-cols-1 lg:grid-cols-[1fr_minmax(0,560px)] gap-10 lg:gap-12 items-center">
          <div className="max-w-xl">
            <Eyebrow>
              {pickBlock(homeBlocks, "home.hero.eyebrow", locale)}
            </Eyebrow>
            <h1 className="h1-hero mt-5 text-[var(--ink)]">
              <span className="block font-extrabold">
                {pickBlock(homeBlocks, "home.hero.title1", locale)}
              </span>
              <span className="block font-light text-[var(--ink-2)]">
                {pickBlock(homeBlocks, "home.hero.title2", locale)}
              </span>
              <span className="block font-extrabold">
                {pickBlock(homeBlocks, "home.hero.title3", locale)}
              </span>
            </h1>
            <p className="mt-6 text-[16px] lg:text-[17px] text-[var(--muted)] leading-relaxed max-w-[54ch]">
              {pickBlock(homeBlocks, "home.hero.lead", locale)}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <ButtonLink href={localeHref("/shop", locale)} variant="gold" size="lg">
                {locale === "ar" ? "تسوّق المنتجات" : "Shop Products"}
              </ButtonLink>
              <ButtonLink href={localeHref("/about", locale)} variant="ghost" size="lg">
                {locale === "ar" ? "تعرّف على VYLORA" : "Discover VYLORA"}
              </ButtonLink>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-[12.5px] text-[var(--ink-2)]">
              {[
                locale === "ar" ? "دفع عند الاستلام فقط" : "Cash on delivery only",
                locale === "ar" ? "فاتورة ضريبية مع كل طلب" : "Tax invoice with every order",
                locale === "ar" ? "إرجاع خلال ١٤ يومًا" : "14-day returns",
              ].map((t) => (
                <span key={t} className="inline-flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-[var(--gold)] shrink-0" />
                  <span>{t}</span>
                </span>
              ))}
            </div>
          </div>

          <div>
            <HeroVisual />
          </div>
        </div>
      </section>

      {/* 7.4 Proof strip */}
      <section className="bg-[var(--cream-2)] border-b border-[var(--goldline)]">
        <div className="vylora-container grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-x-reverse divide-[var(--line)]">
          {stats.map((s, i) => (
            <div key={i} className="py-7 lg:py-9 px-4 text-center">
              <div className="font-caps text-[34px] lg:text-[38px] font-medium text-[var(--ink)] leading-none" style={{ letterSpacing: 0 }}>
                {formatNumber(Number(s.value) || 0, locale)}
              </div>
              <div className="mt-2.5 text-[12px] text-[var(--muted)]">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* 7.5 Category tiles */}
      <section className="vylora-section bg-[var(--cream-3)] border-b border-[var(--goldline)]">
        <div className="vylora-container">
          <SectionHead
            eyebrow={locale === "ar" ? "الفئات" : "Categories"}
            title={locale === "ar" ? "ثلاث فئات، بثلاث قواعد تداول." : "Three Categories, Three Rules."}
          />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {categories.map((cat) => {
              const isRx = cat.saleMode === "reference";
              const href = isRx
                ? localeHref("/medicines", locale)
                : localeHref(`/c/${cat.slug}`, locale);
              return (
                <Link
                  key={cat.id}
                  href={href}
                  className={`vylora-card group relative flex flex-col justify-between min-h-[380px] lg:min-h-[430px] p-7 rounded-[var(--r-sm)] border overflow-hidden ${
                    isRx
                      ? "bg-[var(--green)] text-[var(--cream-2)] border-[var(--gold)]/35"
                      : "bg-[var(--cream-2)] text-[var(--ink)] border-[var(--line)]"
                  }`}
                >
                  {/* Top visual */}
                  <div className="flex items-start justify-between gap-3 z-10">
                    <SaleModeBadge mode={cat.saleMode} locale={locale} />
                    {isRx && (
                      <Lock className="w-5 h-5 text-[var(--gold-3)]" aria-hidden="true" />
                    )}
                  </div>

                  <div className="my-auto py-8 flex items-center justify-center">
                    {isRx ? (
                      <div className="w-36 h-36 rounded-full border border-[var(--gold-3)]/45 flex items-center justify-center">
                        <span
                          dir="ltr"
                          className="font-display-en text-[68px] text-[var(--gold-3)] leading-none"
                        >
                          Rx
                        </span>
                      </div>
                    ) : (
                      <div className="w-36 h-36 rounded-full bg-[var(--cream-3)] border border-[var(--goldline)] flex items-center justify-center group-hover:scale-[1.03] transition-transform">
                        <span
                          dir="ltr"
                          className="font-caps text-[11px] text-[var(--gold)] text-center px-3"
                          style={{ letterSpacing: "0.28em" }}
                        >
                          {cat.kickerEn || cat.slug.toUpperCase()}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Bottom copy veil */}
                  <div
                    className={`z-10 pt-5 border-t ${
                      isRx ? "border-[var(--gold-3)]/25" : "border-[var(--line)]"
                    }`}
                  >
                    <span
                      dir="ltr"
                      className={`font-caps text-[10px] block mb-1.5 ${
                        isRx ? "text-[var(--gold-3)]" : "text-[var(--gold)]"
                      }`}
                      style={{ letterSpacing: "0.3em" }}
                    >
                      {cat.kickerEn}
                    </span>
                    <h3 className="h3-tile font-bold">
                      {locale === "ar" ? cat.nameAr : cat.nameEn}
                    </h3>
                    <p
                      className={`mt-2 text-[13.5px] leading-relaxed ${
                        isRx ? "text-[var(--cream-2)]/80" : "text-[var(--muted)]"
                      }`}
                    >
                      {locale === "ar" ? cat.descriptionAr : cat.descriptionEn}
                    </p>
                    <span
                      className={`mt-4 inline-flex items-center gap-2 text-[13.5px] font-medium ${
                        isRx ? "text-[var(--gold-3)]" : "text-[var(--ink)] group-hover:text-[var(--gold)]"
                      }`}
                    >
                      <span>
                        {isRx
                          ? locale === "ar"
                            ? "دخول البوابة"
                            : "Enter Portal"
                          : locale === "ar"
                          ? "تسوّق الآن"
                          : "Shop Now"}
                      </span>
                      <ArrowRight className="w-4 h-4 icon-arrow" aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7.6 Selected products */}
      <section className="vylora-section bg-[var(--cream)] border-b border-[var(--goldline)]">
        <div className="vylora-container">
          <SectionHead
            eyebrow={locale === "ar" ? "الأكثر طلبًا" : "Most Requested"}
            title={locale === "ar" ? "منتجات مختارة" : "Selected Products"}
            endLink={{
              label: dict.common.viewAll,
              href: localeHref("/shop", locale),
            }}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {featuredProducts.map((prod) => (
              <ProductCard key={prod.id} product={prod} locale={locale} />
            ))}
          </div>
          <p className="mt-8 text-[13px] text-[var(--muted)] text-center">
            {locale === "ar"
              ? "الأسعار شاملة ضريبة القيمة المضافة. الدفع عند الاستلام فقط في هذه المرحلة."
              : "Prices include VAT. Cash on delivery is the only payment method at this stage."}
          </p>
        </div>
      </section>

      {/* 7.7 Brand line band */}
      <section className="py-14 bg-[var(--cream-3)] border-b border-[var(--goldline)] text-center">
        <div className="vylora-container">
          <div
            dir="ltr"
            className="font-display-en text-[22px] md:text-[32px] gold-text-grad inline-flex flex-wrap items-center justify-center gap-4 md:gap-6"
            style={{ letterSpacing: "0.34em" }}
          >
            <span>SCIENCE.</span>
            <span className="text-[var(--gold)] text-[14px]" aria-hidden="true">◆</span>
            <span>BALANCE.</span>
            <span className="text-[var(--gold)] text-[14px]" aria-hidden="true">◆</span>
            <span>TRANSFORMATION.</span>
          </div>
          <p className="mt-4 text-[14px] text-[var(--muted)] max-w-2xl mx-auto">
            {pickBlock(homeBlocks, "home.brandline.sub", locale)}
          </p>
        </div>
      </section>

      {/* 7.8 Prescription policy band (--green) */}
      <section className="vylora-section bg-[var(--green)] text-[var(--cream-2)] border-b border-[var(--gold)]/30">
        <div className="vylora-container grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-6">
            <Eyebrow light>
              {pickBlock(homeBlocks, "home.policy.eyebrow", locale)}
            </Eyebrow>
            <h2 className="h2-section font-bold mt-4 whitespace-pre-line text-[var(--cream-2)]">
              {pickBlock(homeBlocks, "home.policy.title", locale)}
            </h2>
            <p className="mt-5 text-[15.5px] leading-relaxed text-[var(--cream-2)]/85 max-w-[54ch]">
              {pickBlock(homeBlocks, "home.policy.body", locale)}
            </p>
            {legalSlot && (
              <p className="mt-5 ps-4 border-s-2 border-[var(--gold-2)] text-[13px] text-[var(--gold-4)]/80">
                {legalSlot}
              </p>
            )}
            <div className="mt-8">
              <ButtonLink
                href={localeHref("/medicines", locale)}
                variant="ghost-light"
                size="lg"
              >
                <Lock className="w-4 h-4 text-[var(--gold-3)]" aria-hidden="true" />
                <span>
                  {locale === "ar"
                    ? "بوابة المتخصصين الصحيين"
                    : "Healthcare Professionals Portal"}
                </span>
              </ButtonLink>
            </div>
          </div>

          <div className="lg:col-span-6">
            <ol className="space-y-6">
              {rxSteps.map((st) => (
                <li
                  key={st.n}
                  className="flex items-start gap-4 p-5 border border-[var(--gold-3)]/25 rounded-[var(--r-sm)] bg-[#1A2A21]/60"
                >
                  <span className="w-9 h-9 rounded-full border border-[var(--gold-3)] text-[var(--gold-3)] inline-flex items-center justify-center text-[15px] font-medium shrink-0">
                    {st.n}
                  </span>
                  <div>
                    <h3 className="text-[17px] font-bold text-[var(--cream-2)]">
                      {st.title}
                    </h3>
                    <p className="mt-1.5 text-[13.5px] text-[var(--cream-2)]/75 leading-relaxed">
                      {st.body}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* 7.9 About */}
      <section className="vylora-section bg-[var(--cream)] border-b border-[var(--goldline)]">
        <div className="vylora-container grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6">
            <figure className="relative overflow-hidden rounded-[var(--r-sm)] border border-[var(--goldline)] bg-[var(--ink)]">
              {labImgId ? (
                <img
                  src={`/api/files/${labImgId}`}
                  alt={pickBlock(homeBlocks, "home.about.labCaption", locale)}
                  loading="lazy"
                  className="w-full aspect-[4/3] object-cover"
                  style={{ filter: "sepia(0.34) saturate(0.85)" }}
                />
              ) : (
                <div className="w-full aspect-[4/3] bg-[var(--ink-2)]" />
              )}
              <figcaption className="flex items-center justify-between px-4 py-2.5 bg-[var(--ink)] text-[12px] text-[var(--gold-3)] border-t border-[var(--gold)]/30">
                <span>{pickBlock(homeBlocks, "home.about.labCaption", locale)}</span>
                <span dir="ltr" className="font-caps text-[10px] opacity-75" style={{ letterSpacing: "0.24em" }}>
                  PLACEHOLDER
                </span>
              </figcaption>
            </figure>
          </div>

          <div className="lg:col-span-6">
            <Eyebrow>{dict.nav.about}</Eyebrow>
            <h2 className="h2-section font-bold mt-4 whitespace-pre-line">
              {pickBlock(homeBlocks, "home.about.title", locale)}
            </h2>
            <p className="mt-5 text-[15.5px] text-[var(--ink-2)] leading-relaxed">
              {pickBlock(homeBlocks, "home.about.p1", locale)}
            </p>
            <p className="mt-4 text-[15.5px] text-[var(--muted)] leading-relaxed">
              {pickBlock(homeBlocks, "home.about.p2", locale)}
            </p>

            <div className="mt-7 flex items-center gap-3.5 pb-6 border-b border-[var(--line)]">
              <div className="w-12 h-12 rounded-full border border-[var(--gold)] bg-[var(--gold-4)]/40 flex items-center justify-center font-display-en text-[18px] text-[var(--gold)] shrink-0">
                V
              </div>
              <div>
                <div className="text-[15px] font-bold text-[var(--ink)]">
                  {pickBlock(homeBlocks, "home.about.founder", locale)}
                </div>
                <div className="text-[12.5px] text-[var(--muted)]">
                  {pickBlock(homeBlocks, "home.about.founderRole", locale)}
                </div>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-4">
              {timeline.map((item) => (
                <div key={item.year} className="border-t border-[var(--goldline)] pt-2.5">
                  <div className="text-[15px] font-bold text-[var(--gold)]">
                    {item.year}
                  </div>
                  <div className="text-[12px] text-[var(--muted)] leading-snug mt-1">
                    {item.text}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 7.10 Quality and compliance */}
      <section className="vylora-section bg-[var(--cream-3)] border-b border-[var(--goldline)]">
        <div className="vylora-container">
          <SectionHead
            eyebrow={dict.nav.quality}
            title={pickBlock(homeBlocks, "home.quality.title", locale)}
            lead={pickBlock(homeBlocks, "home.quality.lead", locale)}
            endLink={{
              label: locale === "ar" ? "تفاصيل الجودة" : "Quality Details",
              href: localeHref("/quality", locale),
            }}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {qualityCells.map((q) => {
              const Icon = q.icon;
              return (
                <div
                  key={q.ref}
                  className="bg-[var(--cream-2)] border border-[var(--line)] rounded-[var(--r-sm)] p-6 flex flex-col gap-3"
                >
                  <Icon className="w-6 h-6 text-[var(--gold)]" aria-hidden="true" />
                  <h3 className="text-[17px] font-bold text-[var(--ink)]">{q.title}</h3>
                  <p className="text-[13.5px] text-[var(--muted)] leading-relaxed flex-1">
                    {q.desc}
                  </p>
                  <div
                    dir="ltr"
                    className="pt-3 border-t border-[var(--line)] font-mono text-[11px] text-[var(--gold)]"
                  >
                    {q.ref}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7.11 Campaign banner with ApprovalBlock */}
      {campaignData && (
        <section className="vylora-section bg-[var(--cream)] border-b border-[var(--goldline)]">
          <div className="vylora-container">
            <div className="grid grid-cols-1 lg:grid-cols-12 bg-[var(--cream-2)] border border-[var(--goldline)] rounded-[var(--r-sm)] overflow-hidden shadow-[var(--shadow-2)]">
              <div className="lg:col-span-7 p-8 lg:p-12 flex flex-col justify-center gap-5">
                <Eyebrow>
                  {locale === "ar"
                    ? campaignData.banner.eyebrowAr
                    : campaignData.banner.eyebrowEn}
                </Eyebrow>
                <h2 className="h2-section font-bold whitespace-pre-line">
                  {locale === "ar"
                    ? campaignData.banner.titleAr
                    : campaignData.banner.titleEn}
                </h2>
                <p className="text-[15px] text-[var(--muted)] leading-relaxed max-w-[50ch]">
                  {locale === "ar"
                    ? campaignData.banner.bodyAr
                    : campaignData.banner.bodyEn}
                </p>
                <div className="flex flex-wrap items-center gap-4">
                  <ButtonLink
                    href={localeHref(campaignData.banner.href, locale)}
                    variant="gold"
                    size="lg"
                  >
                    {locale === "ar"
                      ? campaignData.banner.ctaLabelAr
                      : campaignData.banner.ctaLabelEn}
                  </ButtonLink>
                  {(campaignData.banner.badgeAr || campaignData.banner.badgeEn) && (
                    <span className="text-[13px] font-medium text-[var(--gold)]">
                      {locale === "ar"
                        ? campaignData.banner.badgeAr
                        : campaignData.banner.badgeEn}
                    </span>
                  )}
                </div>
                {campaignData.approval && (
                  <div className="pt-3">
                    <ApprovalBlock approval={campaignData.approval} locale={locale} />
                  </div>
                )}
              </div>
              <div className="lg:col-span-5 bg-[var(--sand)]/40 min-h-[280px] flex items-center justify-center">
                {campaignData.banner.imageId && (
                  <img
                    src={`/api/files/${campaignData.banner.imageId}`}
                    alt={
                      locale === "ar"
                        ? campaignData.banner.titleAr
                        : campaignData.banner.titleEn
                    }
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 7.12 Scientific advisory team */}
      <section className="vylora-section bg-[var(--cream-3)] border-b border-[var(--goldline)]">
        <div className="vylora-container">
          <SectionHead
            eyebrow={locale === "ar" ? "الهيئة العلمية" : "Scientific Advisory"}
            title={pickBlock(homeBlocks, "home.team.title", locale)}
            lead={pickBlock(homeBlocks, "home.team.lead", locale)}
            endLink={{
              label: locale === "ar" ? "الفريق الكامل" : "Full Team",
              href: localeHref("/team", locale),
            }}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {advisoryTeam.map((m) => {
              const name = locale === "ar" ? m.nameAr : m.nameEn;
              const initials = name
                .replace(/^د\.\s*|^Dr\.\s*/i, "")
                .trim()
                .charAt(0);
              return (
                <div
                  key={m.id}
                  className="bg-[var(--cream-2)] border border-[var(--line)] rounded-[var(--r-sm)] p-6 text-center flex flex-col items-center"
                >
                  <div className="w-16 h-16 rounded-full border border-[var(--gold)] bg-[var(--gold-4)]/40 flex items-center justify-center text-[22px] font-bold text-[var(--gold)] mb-4">
                    {initials}
                  </div>
                  <h3 className="text-[16px] font-bold text-[var(--ink)]">{name}</h3>
                  <div className="text-[12.5px] font-medium text-[var(--gold)] mt-1">
                    {locale === "ar" ? m.roleAr : m.roleEn}
                  </div>
                  <p className="mt-4 pt-4 border-t border-[var(--line)] text-[12.5px] text-[var(--muted)] leading-relaxed w-full">
                    {locale === "ar" ? m.credentialsAr : m.credentialsEn}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7.13 Journal */}
      <section className="vylora-section bg-[var(--cream)] border-b border-[var(--goldline)]">
        <div className="vylora-container">
          <SectionHead
            eyebrow={dict.nav.journal}
            title={locale === "ar" ? "ملاحظات من المختبر" : "Notes from the Lab"}
            endLink={{
              label: locale === "ar" ? "كل المقالات" : "All Articles",
              href: localeHref("/journal", locale),
            }}
          />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {journalPosts.map((post) => (
              <Link
                key={post.id}
                href={localeHref(`/journal/${post.slug}`, locale)}
                className="vylora-card group bg-[var(--cream-2)] border border-[var(--line)] rounded-[var(--r-sm)] overflow-hidden flex flex-col"
              >
                <div className="aspect-[16/10] bg-[var(--sand)]/40 overflow-hidden">
                  {post.coverId && (
                    <img
                      src={`/api/files/${post.coverId}`}
                      alt={locale === "ar" ? post.titleAr : post.titleEn}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>
                <div className="p-6 flex flex-col flex-1">
                  <span
                    className="text-[10.5px] font-medium text-[var(--gold)] mb-2"
                    style={{ letterSpacing: locale === "en" ? "0.24em" : 0 }}
                  >
                    {locale === "ar" ? post.categoryAr : post.categoryEn}
                  </span>
                  <h3 className="text-[19px] font-bold text-[var(--ink)] group-hover:text-[var(--gold)] transition-colors">
                    {locale === "ar" ? post.titleAr : post.titleEn}
                  </h3>
                  <p className="mt-2.5 text-[13.5px] text-[var(--muted)] leading-relaxed">
                    {locale === "ar" ? post.excerptAr : post.excerptEn}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 7.14 Contact and policies */}
      <section className="vylora-section bg-[var(--cream-3)]">
        <div className="vylora-container grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5">
            <Eyebrow>{dict.nav.contact}</Eyebrow>
            <h2 className="h2-section font-bold mt-4 whitespace-pre-line">
              {pickBlock(homeBlocks, "home.contact.title", locale)}
            </h2>
            <ul className="mt-7 space-y-4 text-[14.5px] text-[var(--ink-2)]">
              <li className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[var(--gold)] mt-1 shrink-0" />
                <span>{locale === "ar" ? settings.addressAr : settings.addressEn}</span>
              </li>
              <li className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-[var(--gold)] mt-1 shrink-0" />
                <div>
                  <div dir="ltr" className="text-start font-mono text-[14px]">
                    {settings.phone}
                  </div>
                  <div className="text-[12.5px] text-[var(--muted)]">
                    {locale === "ar" ? settings.phoneHoursAr : settings.phoneHoursEn}
                  </div>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-[var(--gold)] mt-1 shrink-0" />
                <span dir="ltr" className="font-mono text-[14px]">
                  {settings.email}
                </span>
              </li>
            </ul>
            <p className="mt-6 pt-5 border-t border-[var(--line)] text-[13.5px] text-[var(--muted)]">
              {pickBlock(homeBlocks, "home.contact.complaints", locale)}
            </p>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 gap-4">
            <div className="bg-[var(--cream-2)] border border-[var(--line)] rounded-[var(--r-sm)] p-6">
              <h3 className="text-[17px] font-bold text-[var(--ink)]">
                {locale === "ar" ? "الدفع عند الاستلام" : "Cash on Delivery"}
              </h3>
              <p className="mt-2 text-[14px] text-[var(--muted)] leading-relaxed">
                {locale === "ar"
                  ? "الدفع نقدًا للمندوب عند التسليم، لكل محافظات مصر. لا بطاقات ولا دفع إلكتروني في هذه المرحلة. الفاتورة الضريبية تُسلَّم مع الطلب."
                  : "Pay cash to the courier upon delivery across all Egyptian governorates. No cards or e-wallets at this stage. A tax invoice accompanies every order."}
              </p>
            </div>
            <div className="bg-[var(--cream-2)] border border-[var(--line)] rounded-[var(--r-sm)] p-6">
              <h3 className="text-[17px] font-bold text-[var(--ink)]">
                {locale === "ar" ? "الإرجاع خلال ١٤ يومًا" : "14-Day Returns"}
              </h3>
              <p className="mt-2 text-[14px] text-[var(--muted)] leading-relaxed">
                {locale === "ar"
                  ? "حق الانسحاب خلال ١٤ يومًا من الاستلام للمنتجات غير المفتوحة، وفق قانون حماية المستهلك ١٨١ لسنة ٢٠١٨."
                  : "Right of withdrawal within 14 days of delivery for unopened products under Egyptian Consumer Protection Law 181/2018."}
              </p>
            </div>
            <div className="bg-[var(--green)] text-[var(--cream-2)] border border-[var(--gold)]/30 rounded-[var(--r-sm)] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-[17px] font-bold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-[var(--gold-3)] shrink-0" />
                  <span>
                    {locale === "ar"
                      ? "الإبلاغ عن أثر جانبي"
                      : "Report an Adverse Event"}
                  </span>
                </h3>
                <p className="mt-2 text-[13.5px] text-[var(--cream-2)]/80 leading-relaxed max-w-xl">
                  {locale === "ar"
                    ? "للإبلاغ عن أثر جانبي أو شكوى جودة، استخدم النموذج المخصّص، يصل مباشرة لمسؤول السلامة الدوائية."
                    : "To report an adverse event or quality complaint, use our dedicated pharmacovigilance form."}
                </p>
              </div>
              <ButtonLink
                href={localeHref("/report-adverse-event", locale)}
                variant="ghost-light"
                className="shrink-0"
              >
                {locale === "ar" ? "افتح النموذج" : "Open Form"}
              </ButtonLink>
            </div>
          </div>
        </div>
      </section>
    </StorefrontShell>
  );
}
