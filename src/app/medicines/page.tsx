import type { Metadata } from "next";
import { MedicinesView } from "@/components/pages/MedicinesView";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "بوابة المتخصصين الصحيين | VYLORA PHARMA",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <MedicinesView locale="ar" />;
}
