import Link from "next/link";
import { cn, localeHref } from "@/lib/format";
import type { Locale } from "@/lib/constants";

export function Wordmark({
  locale,
  light = false,
  size = "md",
  className,
}: {
  locale: Locale;
  light?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const titleSize =
    size === "lg"
      ? "text-[30px] tracking-[0.18em]"
      : size === "sm"
      ? "text-[20px] tracking-[0.16em]"
      : "text-[24px] md:text-[26px] tracking-[0.18em]";

  return (
    <Link
      href={localeHref("/", locale)}
      dir="ltr"
      className={cn(
        "inline-flex flex-col items-center leading-none select-none group",
        className
      )}
      aria-label="VYLORA PHARMA"
    >
      <span
        className={cn(
          "font-display-en font-normal",
          titleSize,
          light ? "text-[var(--cream-2)]" : "text-[var(--ink)]"
        )}
      >
        V<span className="text-[var(--gold-2)]">Y</span>LORA
      </span>
      <span className="flex items-center gap-1.5 mt-1">
        <span className="w-4 h-px bg-[var(--gold-2)]/75" aria-hidden="true" />
        <span
          className={cn(
            "text-[8.5px] font-caps tracking-[0.44em] ps-[0.44em]",
            light ? "text-[var(--gold-3)]" : "text-[var(--gold)]"
          )}
          style={{ letterSpacing: "0.44em" }}
        >
          PHARMA
        </span>
        <span className="w-4 h-px bg-[var(--gold-2)]/75" aria-hidden="true" />
      </span>
    </Link>
  );
}
