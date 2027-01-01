import { CatalogView } from "@/components/pages/CatalogView";

export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ category: string }> }) {
  const { category } = await params;
  return <CatalogView locale="ar" categorySlug={category} />;
}
