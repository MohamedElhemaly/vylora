import { redirect } from "next/navigation";
import { desc } from "drizzle-orm";
import { AdminShell } from "@/components/admin/AdminShell";
import { Table } from "@/components/ui/TableAndEmpty";
import { getCurrentAdmin } from "@/lib/auth";
import { db } from "@/db";
import { posts } from "@/db/schema";

export const dynamic = "force-dynamic";

export default async function AdminJournalPage() {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/admin/login");
  const list = await db.select().from(posts).orderBy(desc(posts.createdAt));
  return (
    <AdminShell admin={admin}>
      <div className="space-y-6">
        <h1 className="text-[26px] font-bold">المقالات والمجلة</h1>
        <Table headers={["العنوان", "التصنيف", "Slug", "الحالة"]}>
          {list.map((p) => (
            <tr key={p.id}>
              <td className="px-4 py-3 font-medium">{p.titleAr}</td>
              <td className="px-4 py-3">{p.categoryAr}</td>
              <td className="px-4 py-3 font-mono text-[12px]" dir="ltr">{p.slug}</td>
              <td className="px-4 py-3">{p.status === "published" ? "منشور" : "مسودة"}</td>
            </tr>
          ))}
        </Table>
      </div>
    </AdminShell>
  );
}
