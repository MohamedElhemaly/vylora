import { redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/AdminShell";
import { SettingsAdminClient } from "@/components/admin/SettingsAdminClient";
import { getCurrentAdmin } from "@/lib/auth";
import { getSiteSettings } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/admin/login");
  const settings = await getSiteSettings();
  return (
    <AdminShell admin={admin}>
      <SettingsAdminClient initial={settings} />
    </AdminShell>
  );
}
