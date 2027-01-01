import * as React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/format";

export function Eyebrow({
  children,
  light = false,
  className,
}: {
  children: React.ReactNode;
  light?: boolean;
  className?: string;
}) {
  return (
    <span className={cn("eyebrow", light && "eyebrow-light", className)}>
      {children}
    </span>
  );
}

export function SectionHead({
  eyebrow,
  title,
  lead,
  endLink,
  light = false,
  className,
}: {
  eyebrow?: string;
  title: React.ReactNode;
  lead?: string;
  endLink?: { label: string; href: string };
  light?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col md:flex-row md:items-end justify-between gap-5 mb-10",
        className
      )}
    >
      <div className="max-w-2xl">
        {eyebrow && (
          <div className="mb-3">
            <Eyebrow light={light}>{eyebrow}</Eyebrow>
          </div>
        )}
        <h2
          className={cn(
            "h2-section font-bold whitespace-pre-line",
            light ? "text-[var(--cream-2)]" : "text-[var(--ink)]"
          )}
        >
          {title}
        </h2>
        {lead && (
          <p
            className={cn(
              "mt-3 text-[15px] leading-relaxed max-w-[60ch]",
              light ? "text-[var(--gold-4)]/80" : "text-[var(--muted)]"
            )}
          >
            {lead}
          </p>
        )}
      </div>
      {endLink && (
        <Link
          href={endLink.href}
          className={cn(
            "inline-flex items-center gap-2 text-[14px] border-b pb-1 transition-colors shrink-0 self-start md:self-auto",
            light
              ? "text-[var(--gold-3)] border-[var(--gold-3)]/50 hover:border-[var(--gold-3)]"
              : "text-[var(--ink)] border-[var(--goldline)] hover:border-[var(--gold)] hover:text-[var(--gold)]"
          )}
        >
          <span>{endLink.label}</span>
          <ArrowRight className="w-4 h-4 icon-arrow" aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}
