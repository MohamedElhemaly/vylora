"use client";

import * as React from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/format";

export interface AccordionItem {
  id: string;
  title: string;
  content: React.ReactNode;
}

export function Accordion({
  items,
  defaultOpenId,
}: {
  items: AccordionItem[];
  defaultOpenId?: string;
}) {
  const [openId, setOpenId] = React.useState<string | null>(
    defaultOpenId ?? items[0]?.id ?? null
  );

  return (
    <div className="border-t border-[var(--line)]">
      {items.map((item) => {
        const isOpen = openId === item.id;
        return (
          <div key={item.id} className="border-b border-[var(--line)]">
            <button
              type="button"
              onClick={() => setOpenId(isOpen ? null : item.id)}
              aria-expanded={isOpen}
              className="w-full flex items-center justify-between py-4 text-start text-[14.5px] font-medium text-[var(--ink)] hover:text-[var(--gold)] transition-colors cursor-pointer min-h-[48px]"
            >
              <span>{item.title}</span>
              <ChevronDown
                className={cn(
                  "w-4 h-4 text-[var(--gold)] transition-transform duration-200 shrink-0",
                  isOpen && "rotate-180"
                )}
                aria-hidden="true"
              />
            </button>
            {isOpen && (
              <div className="pb-5 text-[14px] leading-relaxed text-[var(--ink-2)]">
                {item.content}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
