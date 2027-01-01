import { JournalDetailView } from "@/components/pages/SecondaryPages";
export const dynamic = "force-dynamic";
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <JournalDetailView locale="ar" slug={slug} />;
}
