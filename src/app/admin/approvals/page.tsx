import { redirect } from "next/navigation";
import { desc } from "drizzle-orm";
import { AdminShell } from "@/components/admin/AdminShell";
import { ApprovalsAdminClient } from "@/components/admin/SimpleCrudClients";
import { getCurrentAdmin } from "@/lib/auth";
import { db } from "@/db";
import { promoApprovals } from "@/db/schema";

export const dynamic = "force-dynamic";

export default async function AdminApprovalsPage() {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/admin/login");
  const approvals = await db.select().from(promoApprovals).orderBy(desc(promoApprovals.createdAt));
  return (
    <AdminShell admin={admin}>
      <ApprovalsAdminClient approvals={approvals} />
    </AdminShell>
  );
}
