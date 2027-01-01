import { redirect } from "next/navigation";
import { asc } from "drizzle-orm";
import { AdminShell } from "@/components/admin/AdminShell";
import { CategoriesAdminClient } from "@/components/admin/CategoriesAdminClient";
import { getCurrentAdmin } from "@/lib/auth";
import { db } from "@/db";
import { categories } from "@/db/schema";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/admin/login");
  const cats = await db.select().from(categories).orderBy(asc(categories.sort));
  return (
    <AdminShell admin={admin}>
      <CategoriesAdminClient categories={cats} />
    </AdminShell>
  );
}
