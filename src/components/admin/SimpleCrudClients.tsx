"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Table } from "@/components/ui/TableAndEmpty";

export function AdverseEventsAdminClient({
  rows,
}: {
  rows: {
    id: string;
    refCode: string;
    reporterName: string;
    reporterPhone: string;
    reporterType: string;
    productName: string;
    severity: string;
    description: string;
    status: string;
  }[];
}) {
  const router = useRouter();
  const update = async (id: string, status: string) => {
    await fetch("/api/admin/entities", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ entity: "adverse_event", action: "update", id, data: { status } }),
    });
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-[26px] font-bold">بلاغات السلامة الدوائية والآثار الجانبية</h1>
      <Table headers={["الكود", "المُبلِّغ", "المنتج", "التصنيف", "الوصف", "الحالة", "إجراء"]}>
        {rows.map((r) => (
          <tr key={r.id}>
            <td className="px-4 py-3 font-mono text-[12px]" dir="ltr">{r.refCode}</td>
            <td className="px-4 py-3">
              <div>{r.reporterName}</div>
              <div dir="ltr" className="text-[11px] font-mono text-[var(--muted)] text-end">{r.reporterPhone}</div>
            </td>
            <td className="px-4 py-3">{r.productName}</td>
            <td className="px-4 py-3">{r.severity}</td>
            <td className="px-4 py-3 max-w-xs truncate">{r.description}</td>
            <td className="px-4 py-3">{r.status}</td>
            <td className="px-4 py-3 flex gap-2">
              {r.status !== "reviewing" && (
                <Button size="sm" variant="ghost" onClick={() => update(r.id, "reviewing")}>مراجعة</Button>
              )}
              {r.status !== "closed" && (
                <Button size="sm" variant="dark" onClick={() => update(r.id, "closed")}>إغلاق</Button>
              )}
            </td>
          </tr>
        ))}
      </Table>
    </div>
  );
}

export function ApprovalsAdminClient({
  approvals,
}: {
  approvals: {
    id: string;
    number: string;
    issuer: string;
    validFrom: string;
    validUntil: string;
    pages: string;
    note: string;
  }[];
}) {
  const router = useRouter();
  const [number, setNumber] = React.useState("");
  const [issuer, setIssuer] = React.useState("هيئة الدواء المصرية");
  const [validFrom, setValidFrom] = React.useState("2027-01-01");
  const [validUntil, setValidUntil] = React.useState("2027-12-31");

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch("/api/admin/entities", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        entity: "approval",
        action: "create",
        data: { number, issuer, validFrom, validUntil, pages: '["campaign"]' },
      }),
    });
    setNumber("");
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-[26px] font-bold">الموافقات الدعائية والحملات</h1>
      <form onSubmit={add} className="bg-[var(--cream-2)] border border-[var(--line)] rounded-[var(--r-sm)] p-5 grid grid-cols-1 sm:grid-cols-5 gap-3 items-end">
        <Field label="رقم الموافقة" dir="ltr" value={number} onChange={(e) => setNumber(e.target.value)} required />
        <Field label="الجهة المُصدِرة" value={issuer} onChange={(e) => setIssuer(e.target.value)} required />
        <Field label="من تاريخ" type="date" dir="ltr" value={validFrom} onChange={(e) => setValidFrom(e.target.value)} required />
        <Field label="صالحة حتى" type="date" dir="ltr" value={validUntil} onChange={(e) => setValidUntil(e.target.value)} required />
        <Button type="submit" variant="gold">إضافة موافقة</Button>
      </form>
      <Table headers={["الرقم", "الجهة", "من", "حتى", "الصفحات"]}>
        {approvals.map((a) => (
          <tr key={a.id}>
            <td className="px-4 py-3 font-mono text-[12px]" dir="ltr">{a.number}</td>
            <td className="px-4 py-3">{a.issuer}</td>
            <td className="px-4 py-3 font-mono text-[12px]" dir="ltr">{a.validFrom}</td>
            <td className="px-4 py-3 font-mono text-[12px]" dir="ltr">{a.validUntil}</td>
            <td className="px-4 py-3 font-mono text-[12px]" dir="ltr">{a.pages}</td>
          </tr>
        ))}
      </Table>
    </div>
  );
}
