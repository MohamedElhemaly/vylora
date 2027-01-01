import type { Metadata } from "next";
import { CheckoutPageView } from "@/components/pages/SecondaryPages";
export const dynamic = "force-dynamic";
export const metadata: Metadata = { robots: { index: false, follow: false } };
export default function Page() { return <CheckoutPageView locale="ar" />; }
