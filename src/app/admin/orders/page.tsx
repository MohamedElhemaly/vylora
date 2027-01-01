import { redirect } from "next/navigation";
import { desc, asc } from "drizzle-orm";
import { AdminShell } from "@/components/admin/AdminShell";
import { OrdersAdminClient } from "@/components/admin/OrdersAdminClient";
import { getCurrentAdmin } from "@/lib/auth";
import { db } from "@/db";
import { orders, orderItems, orderEvents } from "@/db/schema";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage() {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/admin/login");

  const [allOrders, items, events] = await Promise.all([
    db.select().from(orders).orderBy(desc(orders.placedAt)),
    db.select().from(orderItems),
    db.select().from(orderEvents).orderBy(asc(orderEvents.createdAt)),
  ]);

  const hydrated = allOrders.map((o) => ({
    ...o,
    placedAt: o.placedAt.toISOString(),
    items: items.filter((i) => i.orderId === o.id),
    events: events
      .filter((e) => e.orderId === o.id)
      .map((e) => ({ ...e, createdAt: e.createdAt.toISOString() })),
  }));

  return (
    <AdminShell admin={admin}>
      <OrdersAdminClient orders={hydrated} />
    </AdminShell>
  );
}
