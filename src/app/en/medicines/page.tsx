import type { Metadata } from "next";
import { MedicinesView } from "@/components/pages/MedicinesView";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "HCP Portal | VYLORA PHARMA",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <MedicinesView locale="en" />;
}
