import * as React from "react";
import Link from "next/link";
import { ShieldCheck, AlertTriangle } from "lucide-react";
import { generateQrDataUrl } from "@/lib/qr";
import { isApprovalExpired, localeHref } from "@/lib/format";
import { getDictionary } from "@/i18n";
import type { Locale } from "@/lib/constants";

export async function ApprovalBlock({
  approval,
  locale,
}: {
  approval: {
    id: string;
    number: string;
    issuer: string;
    validFrom: string;
    validUntil: string;
    qrTarget: string;
  };
  locale: Locale;
}) {
  const dict = getDictionary(locale);
  const expired = isApprovalExpired(approval.validUntil);
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const targetUrl = approval.qrTarget.startsWith("http")
    ? approval.qrTarget
    : `${baseUrl}${localeHref(approval.qrTarget, locale)}`;
  const qrDataUrl = await generateQrDataUrl(targetUrl);

  return (
    <div
      className={`flex items-center gap-4 p-3.5 border rounded-[var(--r-sm)] max-w-md ${
        expired
          ? "bg-[#F5E4C3] border-[#A3691A]"
          : "bg-[var(--cream-2)] border-[var(--goldline)]"
      }`}
    >
      {qrDataUrl && (
        <img
          src={qrDataUrl}
          alt={dict.approval.verify}
          width={68}
          height={68}
          className="w-[68px] h-[68px] shrink-0 border border-[var(--line)] bg-[var(--cream-2)]"
        />
      )}
      <div className="text-[12px] leading-relaxed min-w-0">
        <div
          className={`flex items-center gap-1.5 font-medium mb-1 ${
            expired ? "text-[#8C5C12]" : "text-[var(--green)]"
          }`}
        >
          {expired ? (
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
          ) : (
            <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
          )}
          <span>
            {expired ? dict.approval.expiredBadge : dict.approval.badge}
          </span>
        </div>
        <div className="text-[var(--ink-2)] truncate">
          {dict.approval.number}:{" "}
          <span dir="ltr" className="font-mono text-[11.5px]">
            {approval.number}
          </span>
        </div>
        <div className="text-[var(--muted)] flex flex-wrap items-center gap-x-2">
          <span>
            {dict.approval.validUntil}:{" "}
            <span dir="ltr" className="font-mono text-[11px]">
              {approval.validUntil}
            </span>
          </span>
          <Link
            href={localeHref(`/approval/${approval.id}`, locale)}
            className="underline text-[var(--gold)] hover:text-[var(--ink)]"
          >
            {dict.approval.verify}
          </Link>
        </div>
      </div>
    </div>
  );
}
