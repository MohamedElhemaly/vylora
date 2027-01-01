import { CartProvider } from "@/components/cart/CartContext";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { MobileBottomBar } from "@/components/layout/MobileBottomBar";
import { getSiteSettings, getContentMap, pickBlock } from "@/lib/queries";
import type { Locale } from "@/lib/constants";

export async function StorefrontShell({
  locale,
  children,
}: {
  locale: Locale;
  children: React.ReactNode;
}) {
  const [settings, footerBlocks] = await Promise.all([
    getSiteSettings(),
    getContentMap("footer"),
  ]);

  const announcements: [string, string, string] = [
    locale === "ar" ? settings.announcement1Ar : settings.announcement1En,
    locale === "ar" ? settings.announcement2Ar : settings.announcement2En,
    locale === "ar" ? settings.announcement3Ar : settings.announcement3En,
  ];

  const tagline = pickBlock(
    footerBlocks,
    "footer.tagline",
    locale,
    locale === "ar"
      ? "علمٌ دقيق. توازنٌ يومي. تحوّلٌ تراه."
      : "Science, precisely. Balance, daily. Transformation, visible."
  );
  const legalNote = pickBlock(
    footerBlocks,
    "footer.legal",
    locale,
    locale === "ar"
      ? "الأدوية لا تُباع عبر الإنترنت."
      : "Medicines are not sold online."
  );

  return (
    <CartProvider locale={locale}>
      <div className="min-h-screen flex flex-col pb-mobile-nav">
        <SiteHeader locale={locale} announcements={announcements} />
        <main className="flex-1">{children}</main>
        <SiteFooter
          locale={locale}
          settings={settings}
          tagline={tagline}
          legalNote={legalNote}
        />
        <MobileBottomBar locale={locale} />
      </div>
    </CartProvider>
  );
}
