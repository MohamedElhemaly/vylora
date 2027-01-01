import type { Metadata } from "next";
import { CatalogView } from "@/components/pages/CatalogView";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Products | VYLORA PHARMA",
  alternates: { canonical: "/en/shop", languages: { ar: "/shop", en: "/en/shop" } },
};

export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string; featured?: string }> }) {
  const sp = await searchParams;
  return <CatalogView locale="en" searchQuery={sp.q} featuredOnly={sp.featured === "1"} />;
}
