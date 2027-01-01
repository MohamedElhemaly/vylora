import { formatPriceParts, cn } from "@/lib/format";
import type { Locale } from "@/lib/constants";

export function Price({
  amount,
  locale,
  size = "md",
  strike = false,
  className,
}: {
  amount: number;
  locale: Locale;
  size?: "sm" | "md" | "lg";
  strike?: boolean;
  className?: string;
}) {
  const { number, currency, isPrefix } = formatPriceParts(amount, locale);
  const numClass =
    size === "lg"
      ? "text-[28px] font-medium"
      : size === "sm"
      ? "text-[14px]"
      : "text-[21px] font-medium";
  const curClass =
    size === "lg"
      ? "text-[13px]"
      : size === "sm"
      ? "text-[10.5px]"
      : "text-[11px]";

  return (
    <span
      className={cn(
        "inline-flex items-baseline gap-1 font-caps tracking-normal normal-case",
        strike ? "line-through text-[var(--muted)]" : "text-[var(--ink)]",
        className
      )}
      style={{ letterSpacing: 0 }}
    >
      {isPrefix ? (
        <>
          <span className={cn(curClass, "text-[var(--muted)]")}>{currency}</span>
          <span className={numClass}>{number}</span>
        </>
      ) : (
        <>
          <span className={numClass}>{number}</span>
          <span className={cn(curClass, "text-[var(--muted)]")}>{currency}</span>
        </>
      )}
    </span>
  );
}
