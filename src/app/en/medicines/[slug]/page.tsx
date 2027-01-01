import type { Metadata } from "next";
import { MedicineDetailView } from "@/components/pages/MedicineDetailView";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Reference Sheet | HCP Only",
  robots: { index: false, follow: false },
};

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <MedicineDetailView locale="en" slug={slug} />;
}
