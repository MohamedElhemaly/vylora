import type { Metadata } from "next";
import { HomePageView } from "@/components/pages/HomePageView";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "VYLORA PHARMA | علمٌ دقيق. توازنٌ يومي. تحوّلٌ تراه.",
  description: "مستحضرات تجميل ومكمّلات غذائية بمعايير صيدلانية في مصر. الدفع عند الاستلام في كل المحافظات.",
  alternates: {
    canonical: "/",
    languages: { ar: "/", en: "/en" },
  },
};

export default function Page() {
  return <HomePageView locale="ar" />;
}
