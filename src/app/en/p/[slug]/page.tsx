import type { Metadata } from "next";
import { ProductDetailView } from "@/components/pages/ProductDetailView";
import { getProductBySlug } from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const prod = await getProductBySlug(slug);
  if (!prod) return {};
  const isRef = prod.effectiveSaleMode === "reference";
  return {
    title: `${prod.nameEn} | VYLORA PHARMA`,
    description: isRef ? undefined : prod.shortEn,
    robots: isRef ? { index: false, follow: false } : undefined,
    alternates: {
      canonical: `/en/p/${slug}`,
      languages: { ar: `/p/${slug}`, en: `/en/p/${slug}` },
    },
  };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <ProductDetailView locale="en" slug={slug} />;
}
