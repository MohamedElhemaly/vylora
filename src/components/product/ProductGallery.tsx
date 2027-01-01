"use client";

import * as React from "react";
import { cn } from "@/lib/format";

export function ProductGallery({
  images,
  altFallback,
}: {
  images: { id: string; fileId: string; altAr: string; altEn: string }[];
  altFallback: string;
}) {
  const [activeIdx, setActiveIdx] = React.useState(0);
  const active = images[activeIdx] || images[0];

  return (
    <div className="flex flex-col gap-4">
      <div
        className="w-full aspect-square max-h-[520px] rounded-[var(--r-sm)] border border-[var(--line)] overflow-hidden flex items-center justify-center relative"
        style={{
          background:
            "radial-gradient(circle at 50% 42%, #FBF4E7 0%, #F1E2C9 60%, #E8D3B2 100%)",
        }}
      >
        {active ? (
          <img
            src={`/api/files/${active.fileId}`}
            alt={active.altAr || altFallback}
            className="w-full h-full object-cover"
          />
        ) : (
          <span className="text-[var(--muted)] text-[14px]">{altFallback}</span>
        )}
      </div>

      {images.length > 1 && (
        <div className="flex items-center gap-3 overflow-x-auto pb-1">
          {images.map((img, i) => (
            <button
              key={img.id}
              type="button"
              onClick={() => setActiveIdx(i)}
              className={cn(
                "w-[88px] h-[88px] lg:w-[104px] lg:h-[104px] shrink-0 rounded-[var(--r-sm)] overflow-hidden border transition-colors cursor-pointer bg-[var(--sand)]/30",
                i === activeIdx
                  ? "border-[var(--gold)] ring-1 ring-[var(--gold)]"
                  : "border-[var(--line)] hover:border-[var(--goldline)]"
              )}
              aria-label={`View image ${i + 1}`}
            >
              <img
                src={`/api/files/${img.fileId}`}
                alt={img.altAr || altFallback}
                className="w-full h-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
