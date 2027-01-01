import type { Metadata } from "next";
import { headers } from "next/headers";
import { fontVariables } from "@/lib/fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "VYLORA PHARMA",
  description:
    "مستحضرات تجميل ومكمّلات غذائية بمعايير صيدلانية في مصر. الأدوية مرجع للمتخصصين الصحيين فقط.",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const hdrs = await headers();
  const locale = hdrs.get("x-vylora-locale") === "en" ? "en" : "ar";
  const dir = locale === "en" ? "ltr" : "rtl";

  return (
    <html lang={locale} dir={dir} className={fontVariables}>
      <body className="bg-[var(--cream)] text-[var(--ink)] antialiased min-h-screen overflow-x-clip">
        {children}
      </body>
    </html>
  );
}
