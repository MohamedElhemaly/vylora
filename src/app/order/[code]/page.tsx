import type { Metadata } from "next";
import { OrderConfirmView } from "@/components/pages/OrderConfirmView";
export const dynamic = "force-dynamic";
export const metadata: Metadata = { robots: { index: false, follow: false } };
export default async function Page({ params, searchParams }: { params: Promise<{ code: string }>; searchParams: Promise<{ phone?: string }> }) {
  const { code } = await params;
  const sp = await searchParams;
  return <OrderConfirmView locale="ar" code={code} phone={sp.phone} />;
}
