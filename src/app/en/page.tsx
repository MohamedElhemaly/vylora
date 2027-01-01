import type { Metadata } from "next";
import { HomePageView } from "@/components/pages/HomePageView";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "VYLORA PHARMA | Science. Balance. Transformation.",
  description: "Pharmaceutical-grade skincare and food supplements made in Egypt. Cash on delivery nationwide.",
  alternates: {
    canonical: "/en",
    languages: { ar: "/", en: "/en" },
  },
};

export default function Page() {
  return <HomePageView locale="en" />;
}
