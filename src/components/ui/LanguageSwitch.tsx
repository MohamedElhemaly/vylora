"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { stripLocalePrefix, localeHref, cn } from "@/lib/format";
import type { Locale } from "@/lib/constants";

export function LanguageSwitch({
  locale,
  compact = false,
}: {
  locale: Locale;
  compact?: boolean;
}) {
  const pathname = usePathname() || "/";
  const { path } = stripLocalePrefix(pathname);
  const arHref = localeHref(path, "ar");
  const enHref = localeHref(path, "en");

  return (
    <div
      className={cn(
        "inline-flex items-center border border-[var(--goldline)] rounded-[var(--r-sm)] overflow-hidden text-[11px] font-medium leading-none shrink-0",
        compact ? "h-[26px]" : "h-7"
      )}
      dir="ltr"
      role="group"
      aria-label="Language"
    >
      <Link
        href={arHref}
        className={cn(
          "px-2.5 h-full inline-flex items-center justify-center transition-colors",
          locale === "ar"
            ? "bg-[var(--gold-2)] text-[#1C1B18]"
            : "text-[var(--gold-3)] hover:text-[var(--cream-2)]"
        )}
        aria-current={locale === "ar" ? "true" : undefined}
      >
        AR
      </Link>
      <Link
        href={enHref}
        className={cn(
          "px-2.5 h-full inline-flex items-center justify-center border-s border-[var(--goldline)]/60 transition-colors",
          locale === "en"
            ? "bg-[var(--gold-2)] text-[#1C1B18]"
            : "text-[var(--gold-3)] hover:text-[var(--cream-2)]"
        )}
        aria-current={locale === "en" ? "true" : undefined}
      >
        EN
      </Link>
    </div>
  );
}
