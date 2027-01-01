import { redirect } from "next/navigation";
import { asc } from "drizzle-orm";
import { AdminShell } from "@/components/admin/AdminShell";
import { Table } from "@/components/ui/TableAndEmpty";
import { getCurrentAdmin } from "@/lib/auth";
import { db } from "@/db";
import { pharmacies } from "@/db/schema";
import { getGovernorateLabel } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function AdminPharmaciesPage() {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/admin/login");
  const list = await db.select().from(pharmacies).orderBy(asc(pharmacies.governorate));
  return (
    <AdminShell admin={admin}>
      <div className="space-y-6">
        <h1 className="text-[26px] font-bold">الصيدليات الشريكة ({list.length})</h1>
        <Table headers={["الصيدلية", "المحافظة", "المنطقة", "الهاتف", "ساعات العمل"]}>
          {list.map((ph) => (
            <tr key={ph.id}>
              <td className="px-4 py-3 font-medium">{ph.name}</td>
              <td className="px-4 py-3">{getGovernorateLabel(ph.governorate, "ar")}</td>
              <td className="px-4 py-3">{ph.area}</td>
              <td className="px-4 py-3 font-mono text-[12px]" dir="ltr">{ph.phone}</td>
              <td className="px-4 py-3 font-mono text-[12px]" dir="ltr">{ph.hours}</td>
            </tr>
          ))}
        </Table>
      </div>
    </AdminShell>
  );
}
