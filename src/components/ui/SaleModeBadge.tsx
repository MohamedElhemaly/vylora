import type { SaleMode } from "@/db/schema";
import type { Locale } from "@/lib/constants";
import { getDictionary } from "@/i18n";
import { cn } from "@/lib/format";

export function SaleModeBadge({
  mode,
  locale,
  className,
}: {
  mode: SaleMode;
  locale: Locale;
  className?: string;
}) {
  const dict = getDictionary(locale);

  const label =
    mode === "buy"
      ? dict.modes.buy
      : mode === "pharmacy_only"
      ? dict.modes.pharmacy_only
      : mode === "reference"
      ? dict.modes.reference
      : dict.modes.hidden;

  const style =
    mode === "buy"
      ? "bg-[var(--gold-2)] text-[#1C1B18] border border-[var(--gold)]"
      : mode === "pharmacy_only"
      ? "bg-transparent text-[var(--gold)] border border-[var(--gold)]"
      : mode === "reference"
      ? "bg-[var(--green)] text-[var(--cream-2)] border border-[var(--green)]"
      : "bg-[var(--sand)] text-[var(--ink-2)] border border-[var(--line)]";

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-3 py-1 text-[11px] font-medium leading-none whitespace-nowrap",
        style,
        className
      )}
    >
      {label}
    </span>
  );
}
