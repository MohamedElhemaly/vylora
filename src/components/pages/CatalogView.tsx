import Link from "next/link";
import { StorefrontShell } from "@/components/layout/StorefrontShell";
import { Eyebrow } from "@/components/ui/SectionHead";
import { ProductCard } from "@/components/ui/ProductCard";
import { EmptyState } from "@/components/ui/TableAndEmpty";
import { ButtonLink } from "@/components/ui/Button";
import { getPublishedProducts, getVisibleCategories } from "@/lib/queries";
import { localeHref } from "@/lib/format";
import { getDictionary } from "@/i18n";
import type { Locale } from "@/lib/constants";

export async function CatalogView({
  locale,
  categorySlug,
  searchQuery,
  featuredOnly = false,
}: {
  locale: Locale;
  categorySlug?: string;
  searchQuery?: string;
  featuredOnly?: boolean;
}) {
  const dict = getDictionary(locale);
  const [categories, items] = await Promise.all([
    getVisibleCategories(),
    getPublishedProducts({
      categorySlug,
      modes: ["buy", "pharmacy_only"],
      featuredOnly,
      search: searchQuery,
    }),
  ]);

  const activeCategory = categorySlug
    ? categories.find((c) => c.slug === categorySlug)
    : undefined;

  const title = activeCategory
    ? locale === "ar"
      ? activeCategory.nameAr
      : activeCategory.nameEn
    : searchQuery
    ? locale === "ar"
      ? `نتائج البحث: ${searchQuery}`
      : `Search: ${searchQuery}`
    : locale === "ar"
    ? "المنتجات"
    : "Products";

  return (
    <StorefrontShell locale={locale}>
      <section className="vylora-section bg-[var(--cream)]">
        <div className="vylora-container">
          <div className="mb-8">
            <Eyebrow>
              {activeCategory?.kickerEn ||
                (locale === "ar" ? "المتجر" : "Catalogue")}
            </Eyebrow>
            <h1 className="h2-section font-bold mt-3 text-[var(--ink)]">{title}</h1>
            {activeCategory && (
              <p className="mt-3 text-[15px] text-[var(--muted)] max-w-2xl">
                {locale === "ar"
                  ? activeCategory.descriptionAr
                  : activeCategory.descriptionEn}
              </p>
            )}
          </div>

          {/* Category filter pills */}
          <div className="flex flex-wrap items-center gap-2.5 pb-6 mb-8 border-b border-[var(--line)]">
            <Link
              href={localeHref("/shop", locale)}
              className={`px-4 py-2 rounded-full text-[13px] border transition-colors ${
                !categorySlug
                  ? "bg-[var(--ink)] text-[var(--gold-3)] border-[var(--ink)]"
                  : "bg-[var(--cream-2)] text-[var(--ink-2)] border-[var(--line)] hover:border-[var(--gold)]"
              }`}
            >
              {dict.common.viewAll}
            </Link>
            {categories
              .filter((c) => c.saleMode !== "reference")
              .map((cat) => (
                <Link
                  key={cat.id}
                  href={localeHref(`/c/${cat.slug}`, locale)}
                  className={`px-4 py-2 rounded-full text-[13px] border transition-colors ${
                    categorySlug === cat.slug
                      ? "bg-[var(--ink)] text-[var(--gold-3)] border-[var(--ink)]"
                      : "bg-[var(--cream-2)] text-[var(--ink-2)] border-[var(--line)] hover:border-[var(--gold)]"
                  }`}
                >
                  {locale === "ar" ? cat.nameAr : cat.nameEn}
                </Link>
              ))}
          </div>

          {items.length === 0 ? (
            <EmptyState
              message={dict.common.noResults}
              action={
                <ButtonLink href={localeHref("/shop", locale)} variant="ghost">
                  {dict.common.viewAll}
                </ButtonLink>
              }
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {items.map((p) => (
                <ProductCard key={p.id} product={p} locale={locale} />
              ))}
            </div>
          )}
        </div>
      </section>
    </StorefrontShell>
  );
}
