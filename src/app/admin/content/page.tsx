import { redirect } from "next/navigation";
import { asc } from "drizzle-orm";
import { AdminShell } from "@/components/admin/AdminShell";
import { ContentAdminClient } from "@/components/admin/ContentAdminClient";
import { getCurrentAdmin } from "@/lib/auth";
import { db } from "@/db";
import { contentBlocks } from "@/db/schema";

export const dynamic = "force-dynamic";

export default async function AdminContentPage() {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/admin/login");
  const blocks = await db
    .select()
    .from(contentBlocks)
    .orderBy(asc(contentBlocks.page), asc(contentBlocks.sort));
  return (
    <AdminShell admin={admin}>
      <ContentAdminClient blocks={blocks} />
    </AdminShell>
  );
}
