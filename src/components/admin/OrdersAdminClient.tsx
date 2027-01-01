"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Printer } from "lucide-react";
import { Drawer } from "@/components/ui/Drawer";
import { Table } from "@/components/ui/TableAndEmpty";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Field";
import { formatPrice, formatDate } from "@/lib/format";
import { ORDER_STATUS_TRANSITIONS, getGovernorateLabel } from "@/lib/constants";
import type { OrderStatus } from "@/db/schema";

interface OrderDetail {
  id: string;
  code: string;
  status: OrderStatus;
  customerName: string;
  phone: string;
  governorate: string;
  city: string;
  address: string;
  notes: string;
  internalNote: string;
  subtotal: number;
  shipping: number;
  vat: number;
  total: number;
  placedAt: string;
  items: { id: string; nameAr: string; sku: string; qty: number; unitPrice: number; lineTotal: number }[];
  events: { id: string; status: string; note: string; createdAt: string }[];
}

const STATUS_LABELS: Record<OrderStatus, string> = {
  new: "جديد",
  confirmed: "مؤكد",
  packed: "مجهّز",
  shipped: "تم الشحن",
  delivered: "تم التسليم",
  returned: "مرتجع",
  cancelled: "ملغي",
};

export function OrdersAdminClient({ orders }: { orders: OrderDetail[] }) {
  const router = useRouter();
  const [selected, setSelected] = React.useState<OrderDetail | null>(null);
  const [statusNote, setStatusNote] = React.useState("");
  const [internalNote, setInternalNote] = React.useState("");
  const [busy, setBusy] = React.useState(false);

  const openOrder = (o: OrderDetail) => {
    setSelected(o);
    setInternalNote(o.internalNote || "");
    setStatusNote("");
  };

  const transition = async (orderId: string, nextStatus: OrderStatus) => {
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus, note: statusNote }),
      });
      if (res.ok) {
        setSelected(null);
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  };

  const saveInternalNote = async (orderId: string) => {
    setBusy(true);
    try {
      await fetch(`/api/admin/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ internalNote }),
      });
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-[26px] font-bold">الطلبات (الدفع عند الاستلام)</h1>

      <Table headers={["الكود", "العميل", "المحافظة", "الإجمالي", "الدفع", "الحالة", "التاريخ", "عرض"]}>
        {orders.map((o) => (
          <tr key={o.id}>
            <td className="px-4 py-3 font-mono text-[12.5px]" dir="ltr">{o.code}</td>
            <td className="px-4 py-3">{o.customerName}</td>
            <td className="px-4 py-3">{getGovernorateLabel(o.governorate, "ar")}</td>
            <td className="px-4 py-3 font-medium">{formatPrice(o.total, "ar")}</td>
            <td className="px-4 py-3 text-[12px]">الدفع عند الاستلام</td>
            <td className="px-4 py-3">
              <span className="px-2.5 py-1 rounded-full bg-[var(--cream-3)] border border-[var(--goldline)] text-[11.5px]">
                {STATUS_LABELS[o.status]}
              </span>
            </td>
            <td className="px-4 py-3">{formatDate(o.placedAt, "ar")}</td>
            <td className="px-4 py-3">
              <button
                type="button"
                onClick={() => openOrder(o)}
                className="text-[var(--gold)] underline cursor-pointer"
              >
                التفاصيل
              </button>
            </td>
          </tr>
        ))}
      </Table>

      <Drawer
        open={!!selected}
        onClose={() => setSelected(null)}
        title={selected ? `طلب ${selected.code}` : ""}
        widthClass="max-w-[540px]"
      >
        {selected && (
          <div className="space-y-6 text-[14px]">
            <div className="flex items-center justify-between gap-2 pb-4 border-b border-[var(--line)]">
              <span className="px-3 py-1 rounded-full bg-[var(--green)] text-[var(--cream-2)] text-[12px]">
                {STATUS_LABELS[selected.status]}
              </span>
              <Link
                href={`/order/${selected.code}?phone=${encodeURIComponent(selected.phone)}`}
                target="_blank"
                className="inline-flex items-center gap-1.5 text-[13px] text-[var(--gold)] underline"
              >
                <Printer className="w-4 h-4" />
                <span>طباعة الفاتورة</span>
              </Link>
            </div>

            <div className="space-y-1">
              <div><strong>العميل:</strong> {selected.customerName}</div>
              <div><strong>الهاتف:</strong> <span dir="ltr" className="font-mono">{selected.phone}</span></div>
              <div><strong>العنوان:</strong> {getGovernorateLabel(selected.governorate, "ar")} — {selected.city} — {selected.address}</div>
              {selected.notes && <div><strong>ملاحظات العميل:</strong> {selected.notes}</div>}
            </div>

            <div className="border border-[var(--line)] rounded-[var(--r-sm)] divide-y divide-[var(--line)]">
              {selected.items.map((item) => (
                <div key={item.id} className="p-3 flex items-center justify-between">
                  <div>
                    <div className="font-medium">{item.nameAr}</div>
                    <div className="text-[12px] text-[var(--muted)]">× {item.qty}</div>
                  </div>
                  <span>{formatPrice(item.lineTotal, "ar")}</span>
                </div>
              ))}
              <div className="p-3 bg-[var(--cream)] flex justify-between font-bold">
                <span>الإجمالي (شامل الشحن {formatPrice(selected.shipping, "ar")})</span>
                <span>{formatPrice(selected.total, "ar")}</span>
              </div>
            </div>

            {ORDER_STATUS_TRANSITIONS[selected.status].length > 0 && (
              <div className="p-4 bg-[var(--cream)] border border-[var(--goldline)] rounded-[var(--r-sm)] space-y-3">
                <div className="font-bold text-[13.5px]">تحديث الحالة يدويًا</div>
                <input
                  type="text"
                  placeholder="ملاحظة الحدث (اختياري)…"
                  value={statusNote}
                  onChange={(e) => setStatusNote(e.target.value)}
                  className="w-full min-h-[40px] px-3 bg-[var(--cream-2)] border border-[var(--line)] rounded-[var(--r-sm)] text-[13px]"
                />
                <div className="flex flex-wrap gap-2">
                  {ORDER_STATUS_TRANSITIONS[selected.status].map((next) => (
                    <Button
                      key={next}
                      type="button"
                      size="sm"
                      variant={next === "cancelled" ? "ghost" : "gold"}
                      disabled={busy}
                      onClick={() => transition(selected.id, next)}
                    >
                      تحويل إلى: {STATUS_LABELS[next]}
                    </Button>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-2">
              <Textarea
                label="ملاحظة داخلية"
                value={internalNote}
                onChange={(e) => setInternalNote(e.target.value)}
                rows={2}
              />
              <Button size="sm" variant="dark" disabled={busy} onClick={() => saveInternalNote(selected.id)}>
                حفظ الملاحظة
              </Button>
            </div>

            <div className="space-y-2 pt-3 border-t border-[var(--line)]">
              <div className="font-bold text-[13.5px]">سجل الأحداث</div>
              <ul className="space-y-2 text-[12.5px]">
                {selected.events.map((ev) => (
                  <li key={ev.id} className="flex justify-between gap-2 text-[var(--muted)]">
                    <span>
                      <strong className="text-[var(--ink)]">{STATUS_LABELS[ev.status as OrderStatus] || ev.status}</strong>
                      {ev.note ? ` — ${ev.note}` : ""}
                    </span>
                    <span className="shrink-0">{formatDate(ev.createdAt, "ar")}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
}
