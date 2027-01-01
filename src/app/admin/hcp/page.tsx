import { redirect } from "next/navigation";
import { desc } from "drizzle-orm";
import { AdminShell } from "@/components/admin/AdminShell";
import { HcpAdminClient } from "@/components/admin/HcpAdminClient";
import { getCurrentAdmin } from "@/lib/auth";
import { db } from "@/db";
import { hcpAccounts } from "@/db/schema";

export const dynamic = "force-dynamic";

export default async function AdminHcpPage() {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/admin/login");
  const accounts = await db.select().from(hcpAccounts).orderBy(desc(hcpAccounts.createdAt));
  return (
    <AdminShell admin={admin}>
      <HcpAdminClient accounts={accounts} />
    </AdminShell>
  );
}
