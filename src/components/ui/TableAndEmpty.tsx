import * as React from "react";
import { cn } from "@/lib/format";

export function LeafLineArt({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 80 80"
      fill="none"
      aria-hidden="true"
      className={cn("w-16 h-16 text-[var(--gold)]", className)}
    >
      <path
        d="M40 12 C20 26, 20 50, 40 68 C60 50, 60 26, 40 12 Z"
        stroke="currentColor"
        strokeWidth="1.2"
        opacity="0.7"
      />
      <path d="M40 12 L40 68" stroke="currentColor" strokeWidth="1" opacity="0.55" />
      <path d="M40 30 L29 40" stroke="currentColor" strokeWidth="0.9" opacity="0.45" />
      <path d="M40 42 L51 50" stroke="currentColor" strokeWidth="0.9" opacity="0.45" />
    </svg>
  );
}

export function EmptyState({
  message,
  action,
  className,
}: {
  message: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center text-center py-12 px-6 gap-4",
        className
      )}
    >
      <LeafLineArt className="w-16 h-16 opacity-60" />
      <p className="text-[15px] text-[var(--muted)] max-w-sm">{message}</p>
      {action && <div className="mt-1">{action}</div>}
    </div>
  );
}

export function Table({
  headers,
  children,
  className,
}: {
  headers: React.ReactNode[];
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "w-full overflow-x-auto bg-[var(--cream-2)] border border-[var(--line)] rounded-[var(--r-sm)]",
        className
      )}
    >
      <table className="w-full border-collapse text-start">
        <thead>
          <tr className="border-b border-[var(--goldline)] bg-[var(--cream-3)]/60">
            {headers.map((h, i) => (
              <th
                key={i}
                className="px-4 py-3 text-start text-[11.5px] font-medium uppercase text-[var(--gold)] whitespace-nowrap"
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--line)] text-[13.5px] text-[var(--ink-2)]">
          {children}
        </tbody>
      </table>
    </div>
  );
}
