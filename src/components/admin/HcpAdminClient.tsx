"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Table } from "@/components/ui/TableAndEmpty";
import { Button } from "@/components/ui/Button";

export function HcpAdminClient({
  accounts,
}: {
  accounts: {
    id: string;
    name: string;
    email: string;
    licenseNo: string;
    syndicate: string;
    specialty: string;
    workplace: string;
    documentFileId: string | null;
    status: string;
  }[];
}) {
  const router = useRouter();
  const [busy, setBusy] = React.useState<string | null>(null);

  const updateStatus = async (id: string, status: "approved" | "rejected") => {
    setBusy(id);
    try {
      await fetch(`/api/admin/hcp/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      router.refresh();
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-[26px] font-bold">طلبات حسابات المتخصصين الصحيين</h1>
      <Table headers={["الاسم", "رقم القيد", "النقابة / التخصص", "جهة العمل", "المستند", "الحالة", "إجراء"]}>
        {accounts.map((a) => (
          <tr key={a.id}>
            <td className="px-4 py-3">
              <div className="font-medium">{a.name}</div>
              <div dir="ltr" className="text-[11px] font-mono text-[var(--muted)] text-end">{a.email}</div>
            </td>
            <td className="px-4 py-3 font-mono text-[12px]" dir="ltr">{a.licenseNo}</td>
            <td className="px-4 py-3">{a.syndicate} · {a.specialty}</td>
            <td className="px-4 py-3">{a.workplace}</td>
            <td className="px-4 py-3">
              {a.documentFileId ? (
                <a href={`/api/files/${a.documentFileId}`} target="_blank" className="underline text-[var(--gold)]">
                  عرض
                </a>
              ) : (
                "—"
              )}
            </td>
            <td className="px-4 py-3">{a.status}</td>
            <td className="px-4 py-3">
              <div className="flex items-center gap-2">
                {a.status !== "approved" && (
                  <Button size="sm" variant="gold" disabled={busy === a.id} onClick={() => updateStatus(a.id, "approved")}>
                    اعتماد
                  </Button>
                )}
                {a.status !== "rejected" && (
                  <Button size="sm" variant="ghost" disabled={busy === a.id} onClick={() => updateStatus(a.id, "rejected")}>
                    رفض
                  </Button>
                )}
              </div>
            </td>
          </tr>
        ))}
      </Table>
    </div>
  );
}
