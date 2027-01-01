import Link from "next/link";
import { redirect } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { AlertTriangle } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { Table } from "@/components/ui/TableAndEmpty";
import { getCurrentAdmin } from "@/lib/auth";
import { db } from "@/db";
import { orders, products, promoApprovals, hcpAccounts, adverseEvents } from "@/db/schema";
import { formatPrice, formatDate, isApprovalExpired } from "@/lib/format";
import { getGovernorateLabel } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/admin/login");

  const [allOrders, allProducts, approvals, pendingHcp, openAe] = await Promise.all([
    db.select().from(orders).orderBy(desc(orders.placedAt)),
    db.select().from(products),
    db.select().from(promoApprovals),
    db.select().from(hcpAccounts).where(eq(hcpAccounts.status, "pending")),
    db.select().from(adverseEvents).where(eq(adverseEvents.status, "open")),
  ]);

  const now = new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).getTime();

  const todaysOrders = allOrders.filter((o) => o.placedAt.getTime() >= startOfDay);
  const awaitingConfirm = allOrders.filter((o) => o.status === "new");
  const monthRevenue = allOrders
    .filter((o) => o.placedAt.getTime() >= startOfMonth && o.status !== "cancelled")
    .reduce((sum, o) => sum + o.total, 0);
  const lowStock = allProducts.filter(
    (p) => p.saleMode === "buy" && p.stock <= p.lowStockThreshold
  );
  const expiredApprovals = approvals.filter((a) => isApprovalExpired(a.validUntil));

  return (
    <AdminShell admin={admin}>
      <div className="space-y-8">
        <div>
          <h1 className="text-[26px] font-bold">لوحة المتابعة</h1>
          <p className="text-[13.5px] text-[var(--muted)] mt-1">
            ملخص الطلبات، المخزون، التنبيهات الرقابية، والمدفوعات عند الاستلام.
          </p>
        </div>

        {/* Expired promo approval warnings */}
        {expiredApprovals.map((app) => (
          <div
            key={app.id}
            className="flex items-center gap-3 p-4 bg-[#F5E4C3] border border-[#A3691A] rounded-[var(--r-sm)] text-[#8C5C12] text-[14px]"
          >
            <AlertTriangle className="w-5 h-5 shrink-0" />
            <span>
              مادة دعائية منتهية على صفحة [{app.pages}]:{" "}
              <strong dir="ltr">{app.number}</strong>
            </span>
          </div>
        ))}

        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "طلبات اليوم", val: String(todaysOrders.length) },
            { label: "بانتظار التأكيد", val: String(awaitingConfirm.length) },
            { label: "مخزون منخفض", val: String(lowStock.length) },
            { label: "إيراد الشهر", val: formatPrice(monthRevenue, "ar") },
          ].map((k) => (
            <div
              key={k.label}
              className="bg-[var(--cream-2)] border border-[var(--goldline)] rounded-[var(--r-sm)] p-5"
            >
              <div className="text-[12px] text-[var(--muted)]">{k.label}</div>
              <div className="text-[26px] font-bold text-[var(--ink)] mt-1.5">
                {k.val}
              </div>
            </div>
          ))}
        </div>

        {/* Secondary alerts */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Link
            href="/admin/hcp"
            className="p-4 bg-[var(--cream-2)] border border-[var(--line)] rounded-[var(--r-sm)] flex items-center justify-between hover:border-[var(--gold)]"
          >
            <span className="text-[14px]">طلبات تحقق المتخصصين قيد المراجعة</span>
            <span className="px-3 py-1 rounded-full bg-[var(--green)] text-[var(--cream-2)] text-[12px] font-bold">
              {pendingHcp.length}
            </span>
          </Link>
          <Link
            href="/admin/adverse-events"
            className="p-4 bg-[var(--cream-2)] border border-[var(--line)] rounded-[var(--r-sm)] flex items-center justify-between hover:border-[var(--gold)]"
          >
            <span className="text-[14px]">بلاغات السلامة الدوائية المفتوحة</span>
            <span className="px-3 py-1 rounded-full bg-[var(--gold-2)] text-[#1C1B18] text-[12px] font-bold">
              {openAe.length}
            </span>
          </Link>
        </div>

        {/* 5 recent orders */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-[18px] font-bold">أحدث الطلبات</h2>
            <Link href="/admin/orders" className="text-[13px] text-[var(--gold)] underline">
              كل الطلبات
            </Link>
          </div>
          <Table headers={["الكود", "العميل", "المحافظة", "الإجمالي", "الحالة", "التاريخ"]}>
            {allOrders.slice(0, 5).map((o) => (
              <tr key={o.id}>
                <td className="px-4 py-3 font-mono text-[12.5px]" dir="ltr">{o.code}</td>
                <td className="px-4 py-3">{o.customerName}</td>
                <td className="px-4 py-3">{getGovernorateLabel(o.governorate, "ar")}</td>
                <td className="px-4 py-3 font-medium">{formatPrice(o.total, "ar")}</td>
                <td className="px-4 py-3">{o.status}</td>
                <td className="px-4 py-3">{formatDate(o.placedAt, "ar")}</td>
              </tr>
            ))}
          </Table>
        </div>
      </div>
    </AdminShell>
  );
}
