import * as React from "react";
import Link from "next/link";
import { cn } from "@/lib/format";

export type ButtonVariant = "gold" | "ghost" | "dark" | "quiet" | "ghost-light";
export type ButtonSize = "sm" | "md" | "lg";

const variantClasses: Record<ButtonVariant, string> = {
  gold: "gold-grad-bg text-[#1C1B18] font-medium border border-[rgba(142,106,38,0.45)] shadow-[0_8px_20px_-10px_rgba(80,56,16,0.45)] hover:brightness-105",
  ghost:
    "bg-transparent text-[var(--ink)] border border-[var(--goldline)] hover:border-[var(--gold)] hover:bg-[var(--gold-4)]/40",
  "ghost-light":
    "bg-transparent text-[var(--cream-2)] border border-[rgba(231,204,146,0.45)] hover:border-[var(--gold-3)] hover:bg-[rgba(231,204,146,0.1)]",
  dark: "bg-[var(--ink)] text-[var(--cream-2)] border border-[var(--ink)] hover:bg-[var(--ink-2)]",
  quiet:
    "bg-transparent text-[var(--ink)] border-b border-[var(--gold)] rounded-none px-0 min-h-[36px] hover:text-[var(--gold)]",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "min-h-[44px] px-4 text-[13px] rounded-[var(--r-sm)]",
  md: "min-h-[44px] px-6 text-[14px] rounded-[var(--r-sm)]",
  lg: "min-h-[50px] px-8 text-[15px] rounded-[var(--r-sm)]",
};

interface BaseProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  children: React.ReactNode;
}

export function Button({
  variant = "gold",
  size = "md",
  className,
  children,
  ...props
}: BaseProps & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap",
        variant === "quiet" ? "min-h-[36px] text-[14px]" : sizeClasses[size],
        variantClasses[variant],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export function ButtonLink({
  href,
  variant = "gold",
  size = "md",
  className,
  children,
  ...props
}: BaseProps & { href: string } & Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href">) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex items-center justify-center gap-2 transition-all duration-200 whitespace-nowrap",
        variant === "quiet" ? "min-h-[36px] text-[14px]" : sizeClasses[size],
        variantClasses[variant],
        className
      )}
      {...props}
    >
      {children}
    </Link>
  );
}
