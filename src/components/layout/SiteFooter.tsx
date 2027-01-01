import Link from "next/link";
import { Wordmark } from "@/components/ui/Wordmark";
import { getDictionary } from "@/i18n";
import { localeHref } from "@/lib/format";
import type { Locale } from "@/lib/constants";
import type { SiteSettings } from "@/lib/queries";

export function SiteFooter({
  locale,
  settings,
  tagline,
  legalNote,
}: {
  locale: Locale;
  settings: SiteSettings;
  tagline: string;
  legalNote: string;
}) {
  const dict = getDictionary(locale);

  return (
    <footer className="no-print bg-[var(--ink)] text-[var(--cream-2)] border-t border-[var(--gold)]/35">
      <div className="vylora-container py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-[var(--cream-2)]/12">
          {/* Brand col */}
          <div className="lg:col-span-4 flex flex-col items-start gap-4">
            <Wordmark locale={locale} light size="md" />
            <p className="text-[13.5px] text-[var(--gold-4)]/75 leading-relaxed max-w-xs">
              {tagline}
            </p>
            <span className="inline-flex items-center px-3 py-1.5 rounded-full border border-[var(--gold)]/50 text-[11px] text-[var(--gold-3)]">
              {dict.common.codOnly}
            </span>
          </div>

          {/* Shop */}
          <div className="lg:col-span-2">
            <h3 className="text-[12px] font-medium text-[var(--gold-3)] mb-4">
              {dict.footer.shop}
            </h3>
            <ul className="space-y-2.5 text-[13.5px] text-[var(--cream-2)]/80">
              <li>
                <Link href={localeHref("/shop", locale)} className="hover:text-[var(--gold-3)]">
                  {dict.common.viewAll}
                </Link>
              </li>
              <li>
                <Link href={localeHref("/c/cosmetics", locale)} className="hover:text-[var(--gold-3)]">
                  {locale === "ar" ? "مستحضرات التجميل" : "Cosmetics"}
                </Link>
              </li>
              <li>
                <Link href={localeHref("/c/supplements", locale)} className="hover:text-[var(--gold-3)]">
                  {locale === "ar" ? "المكمّلات الغذائية" : "Supplements"}
                </Link>
              </li>
              <li>
                <Link href={localeHref("/pharmacies", locale)} className="hover:text-[var(--gold-3)]">
                  {dict.nav.pharmacies}
                </Link>
              </li>
            </ul>
          </div>

          {/* Company */}
          <div className="lg:col-span-2">
            <h3 className="text-[12px] font-medium text-[var(--gold-3)] mb-4">
              {dict.footer.company}
            </h3>
            <ul className="space-y-2.5 text-[13.5px] text-[var(--cream-2)]/80">
              <li>
                <Link href={localeHref("/about", locale)} className="hover:text-[var(--gold-3)]">
                  {dict.nav.about}
                </Link>
              </li>
              <li>
                <Link href={localeHref("/quality", locale)} className="hover:text-[var(--gold-3)]">
                  {dict.nav.quality}
                </Link>
              </li>
              <li>
                <Link href={localeHref("/team", locale)} className="hover:text-[var(--gold-3)]">
                  {dict.nav.team}
                </Link>
              </li>
              <li>
                <Link href={localeHref("/journal", locale)} className="hover:text-[var(--gold-3)]">
                  {dict.nav.journal}
                </Link>
              </li>
              <li>
                <Link href={localeHref("/contact", locale)} className="hover:text-[var(--gold-3)]">
                  {dict.footer.careers}
                </Link>
              </li>
            </ul>
          </div>

          {/* Help */}
          <div className="lg:col-span-2">
            <h3 className="text-[12px] font-medium text-[var(--gold-3)] mb-4">
              {dict.footer.help}
            </h3>
            <ul className="space-y-2.5 text-[13.5px] text-[var(--cream-2)]/80">
              <li>
                <Link href={localeHref("/contact", locale)} className="hover:text-[var(--gold-3)]">
                  {dict.nav.contact}
                </Link>
              </li>
              <li>
                <Link
                  href={localeHref("/report-adverse-event", locale)}
                  className="hover:text-[var(--gold-3)]"
                >
                  {dict.footer.adverseEvent}
                </Link>
              </li>
              <li>
                <Link
                  href={localeHref("/medicines", locale)}
                  className="hover:text-[var(--gold-3)]"
                >
                  {dict.footer.hcpPortal}
                </Link>
              </li>
              <li>
                <Link
                  href={localeHref("/checkout", locale)}
                  className="hover:text-[var(--gold-3)]"
                >
                  {dict.footer.trackOrder}
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div className="lg:col-span-2">
            <h3 className="text-[12px] font-medium text-[var(--gold-3)] mb-4">
              {dict.footer.legal}
            </h3>
            <ul className="space-y-2.5 text-[13.5px] text-[var(--cream-2)]/80">
              <li>
                <Link href={localeHref("/legal/terms", locale)} className="hover:text-[var(--gold-3)]">
                  {dict.footer.terms}
                </Link>
              </li>
              <li>
                <Link href={localeHref("/legal/privacy", locale)} className="hover:text-[var(--gold-3)]">
                  {dict.footer.privacy}
                </Link>
              </li>
              <li>
                <Link href={localeHref("/legal/returns", locale)} className="hover:text-[var(--gold-3)]">
                  {dict.footer.returns}
                </Link>
              </li>
              <li>
                <Link href={localeHref("/legal/shipping", locale)} className="hover:text-[var(--gold-3)]">
                  {dict.footer.shipping}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <p className="pt-6 text-[12px] text-[var(--cream-2)]/55 max-w-3xl">
          {legalNote}
        </p>

        <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[12px] text-[var(--gold-4)]/65">
          <span>{dict.footer.copyright}</span>
          <span className="flex flex-wrap items-center gap-x-2">
            <span>
              {dict.footer.commercialReg}:{" "}
              <span dir="ltr" className="font-mono">
                {settings.commercialRegNo}
              </span>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {dict.footer.taxReg}:{" "}
              <span dir="ltr" className="font-mono">
                {settings.taxRegNo}
              </span>
            </span>
          </span>
        </div>
      </div>
    </footer>
  );
}
