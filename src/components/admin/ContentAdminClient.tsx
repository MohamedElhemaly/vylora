"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";

interface BlockRow {
  id: string;
  page: string;
  key: string;
  type: string;
  valueAr: string;
  valueEn: string;
}

export function ContentAdminClient({ blocks }: { blocks: BlockRow[] }) {
  const router = useRouter();
  const [edits, setEdits] = React.useState<Record<string, { ar: string; en: string }>>({});
  const [savingId, setSavingId] = React.useState<string | null>(null);
  const [savedId, setSavedId] = React.useState<string | null>(null);

  const grouped = React.useMemo(() => {
    const map = new Map<string, BlockRow[]>();
    for (const b of blocks) {
      const list = map.get(b.page) || [];
      list.push(b);
      map.set(b.page, list);
    }
    return [...map.entries()];
  }, [blocks]);

  const getVals = (b: BlockRow) => edits[b.id] || { ar: b.valueAr, en: b.valueEn };

  const saveBlock = async (b: BlockRow) => {
    const v = getVals(b);
    setSavingId(b.id);
    try {
      const res = await fetch("/api/admin/content", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: b.id, valueAr: v.ar, valueEn: v.en }),
      });
      if (res.ok) {
        setSavedId(b.id);
        setTimeout(() => setSavedId(null), 2000);
        router.refresh();
      }
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-[26px] font-bold">المحتوى والنصوص</h1>
        <p className="text-[13.5px] text-[var(--muted)] mt-1">
          كل نص في الرئيسية والتذييل والسياسات قابل للتعديل هنا فورًا دون إعادة نشر.
        </p>
      </div>

      {grouped.map(([page, items]) => (
        <section key={page} className="space-y-3">
          <h2 className="text-[18px] font-bold text-[var(--gold)] uppercase">{page}</h2>
          <div className="space-y-4">
            {items.map((b) => {
              const v = getVals(b);
              const hasGap = !v.en.trim();
              return (
                <div
                  key={b.id}
                  className="bg-[var(--cream-2)] border border-[var(--line)] rounded-[var(--r-sm)] p-5 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <code dir="ltr" className="text-[12px] text-[var(--gold)] font-mono">
                      {b.key}
                    </code>
                    <div className="flex items-center gap-2">
                      {hasGap && (
                        <span className="px-2 py-0.5 rounded-full bg-[#F5E4C3] text-[#8C5C12] text-[11px]">
                          لا يوجد نص إنجليزي
                        </span>
                      )}
                      {savedId === b.id && (
                        <span className="text-[12px] text-[var(--green)]">تم الحفظ</span>
                      )}
                      <Button
                        size="sm"
                        variant="gold"
                        disabled={savingId === b.id}
                        onClick={() => saveBlock(b)}
                      >
                        حفظ
                      </Button>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <div>
                      <div className="flex justify-between text-[11.5px] text-[var(--muted)] mb-1">
                        <span>العربية</span>
                        <span>{v.ar.length} حرف</span>
                      </div>
                      <textarea
                        rows={b.type === "richtext" ? 4 : 2}
                        value={v.ar}
                        onChange={(e) =>
                          setEdits({ ...edits, [b.id]: { ...v, ar: e.target.value } })
                        }
                        className="w-full px-3 py-2 bg-[var(--cream)] border border-[var(--line)] rounded-[var(--r-sm)] text-[13.5px]"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between text-[11.5px] text-[var(--muted)] mb-1">
                        <span>English</span>
                        <span>{v.en.length} chars</span>
                      </div>
                      <textarea
                        dir="ltr"
                        rows={b.type === "richtext" ? 4 : 2}
                        value={v.en}
                        onChange={(e) =>
                          setEdits({ ...edits, [b.id]: { ...v, en: e.target.value } })
                        }
                        className="w-full px-3 py-2 bg-[var(--cream)] border border-[var(--line)] rounded-[var(--r-sm)] text-[13.5px]"
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
