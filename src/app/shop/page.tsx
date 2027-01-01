import type { Metadata } from "next";
import { CatalogView } from "@/components/pages/CatalogView";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "المنتجات | VYLORA PHARMA",
  alternates: { canonical: "/shop", languages: { ar: "/shop", en: "/en/shop" } },
};

export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string; featured?: string }> }) {
  const sp = await searchParams;
  return <CatalogView locale="ar" searchQuery={sp.q} featuredOnly={sp.featured === "1"} />;
}
