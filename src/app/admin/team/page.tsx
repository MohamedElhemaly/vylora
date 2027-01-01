import { redirect } from "next/navigation";
import { asc, desc } from "drizzle-orm";
import { AdminShell } from "@/components/admin/AdminShell";
import { Table } from "@/components/ui/TableAndEmpty";
import { getCurrentAdmin } from "@/lib/auth";
import { db } from "@/db";
import { teamMembers } from "@/db/schema";

export const dynamic = "force-dynamic";

export default async function AdminTeamPage() {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/admin/login");
  const list = await db.select().from(teamMembers).orderBy(asc(teamMembers.sort));
  void desc;
  return (
    <AdminShell admin={admin}>
      <div className="space-y-6">
        <h1 className="text-[26px] font-bold">الفريق العلمي والإداري</h1>
        <Table headers={["الاسم", "الدور", "هيئة استشارية", "المؤهلات"]}>
          {list.map((m) => (
            <tr key={m.id}>
              <td className="px-4 py-3 font-medium">{m.nameAr}</td>
              <td className="px-4 py-3">{m.roleAr}</td>
              <td className="px-4 py-3">{m.advisory ? "نعم (استشاري)" : "لا (تشغيلي)"}</td>
              <td className="px-4 py-3 text-[12.5px]">{m.credentialsAr}</td>
            </tr>
          ))}
        </Table>
      </div>
    </AdminShell>
  );
}
