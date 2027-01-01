import { redirect } from "next/navigation";
import { desc } from "drizzle-orm";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdverseEventsAdminClient } from "@/components/admin/SimpleCrudClients";
import { getCurrentAdmin } from "@/lib/auth";
import { db } from "@/db";
import { adverseEvents } from "@/db/schema";

export const dynamic = "force-dynamic";

export default async function AdminAdverseEventsPage() {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/admin/login");
  const rows = await db.select().from(adverseEvents).orderBy(desc(adverseEvents.createdAt));
  return (
    <AdminShell admin={admin}>
      <AdverseEventsAdminClient rows={rows} />
    </AdminShell>
  );
}
