import { redirect } from "next/navigation";
import { desc } from "drizzle-orm";
import { AdminShell } from "@/components/admin/AdminShell";
import { Table } from "@/components/ui/TableAndEmpty";
import { getCurrentAdmin } from "@/lib/auth";
import { db } from "@/db";
import { admins, auditLog } from "@/db/schema";
import { formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AdminAdminsPage() {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/admin/login");
  const [adminList, logs] = await Promise.all([
    db.select({ id: admins.id, name: admins.name, email: admins.email, role: admins.role, active: admins.active }).from(admins),
    db.select().from(auditLog).orderBy(desc(auditLog.createdAt)).limit(30),
  ]);
  return (
    <AdminShell admin={admin}>
      <div className="space-y-8">
        <div className="space-y-3">
          <h1 className="text-[26px] font-bold">المديرون</h1>
          <Table headers={["الاسم", "البريد", "الصلاحية", "الحالة"]}>
            {adminList.map((a) => (
              <tr key={a.id}>
                <td className="px-4 py-3 font-medium">{a.name}</td>
                <td className="px-4 py-3 font-mono text-[12px]" dir="ltr">{a.email}</td>
                <td className="px-4 py-3">{a.role}</td>
                <td className="px-4 py-3">{a.active ? "نشط" : "معطّل"}</td>
              </tr>
            ))}
          </Table>
        </div>

        <div className="space-y-3">
          <h2 className="text-[20px] font-bold">سجل التدقيق (آخر ٣٠ عملية)</h2>
          <Table headers={["الوقت", "الكيان", "المعرّف", "الإجراء"]}>
            {logs.map((l) => (
              <tr key={l.id}>
                <td className="px-4 py-3">{formatDate(l.createdAt, "ar")}</td>
                <td className="px-4 py-3 font-mono text-[12px]" dir="ltr">{l.entity}</td>
                <td className="px-4 py-3 font-mono text-[12px]" dir="ltr">{l.entityId}</td>
                <td className="px-4 py-3">{l.action}</td>
              </tr>
            ))}
          </Table>
        </div>
      </div>
    </AdminShell>
  );
}
