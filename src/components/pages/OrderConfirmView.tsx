import { eq, and } from "drizzle-orm";
import { notFound } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { StorefrontShell } from "@/components/layout/StorefrontShell";
import { Price } from "@/components/ui/Price";
import { PrintButton } from "@/components/checkout/PrintButton";
import { db } from "@/db";
import { orders, orderItems } from "@/db/schema";
import { getSiteSettings } from "@/lib/queries";
import { getGovernorateLabel, type Locale } from "@/lib/constants";
import { formatDate, formatPrice } from "@/lib/format";
import { getDictionary } from "@/i18n";

export async function OrderConfirmView({
  locale,
  code,
  phone,
}: {
  locale: Locale;
  code: string;
  phone?: string;
}) {
  const dict = getDictionary(locale);
  const normalizedCode = code.toUpperCase();

  if (!phone) {
    return (
      <StorefrontShell locale={locale}>
        <section className="vylora-section bg-[var(--cream)]">
          <div className="vylora-container max-w-lg text-center space-y-4">
            <h1 className="h2-section font-bold">{dict.checkout.lookupTitle}</h1>
            <p className="text-[14.5px] text-[var(--muted)]">
              {locale === "ar"
                ? "لعرض تفاصيل الطلب والفاتورة يرجى إدخال رقم الموبايل المسجل مع الطلب."
                : "Please enter the mobile number attached to this order to view its invoice."}
            </p>
            <form method="GET" className="flex flex-col gap-3">
              <input
                type="tel"
                name="phone"
                dir="ltr"
                placeholder="01012345678"
                required
                className="min-h-[44px] px-4 bg-[var(--cream-2)] border border-[var(--goldline)] rounded-[var(--r-sm)]"
              />
              <button
                type="submit"
                className="min-h-[44px] gold-grad-bg text-[#1C1B18] font-medium rounded-[var(--r-sm)] cursor-pointer"
              >
                {dict.checkout.lookupButton}
              </button>
            </form>
          </div>
        </section>
      </StorefrontShell>
    );
  }

  const [order] = await db
    .select()
    .from(orders)
    .where(and(eq(orders.code, normalizedCode), eq(orders.phone, phone.trim())))
    .limit(1);

  if (!order) notFound();

  const [items, settings] = await Promise.all([
    db.select().from(orderItems).where(eq(orderItems.orderId, order.id)),
    getSiteSettings(),
  ]);

  return (
    <StorefrontShell locale={locale}>
      <section className="py-10 lg:py-16 bg-[var(--cream)]">
        <div className="vylora-container max-w-3xl space-y-8">
          {/* Confirmation banner (hidden on print) */}
          <div className="no-print bg-[var(--green)] text-[var(--cream-2)] p-7 rounded-[var(--r-sm)] border border-[var(--gold)]/35 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-7 h-7 text-[var(--gold-3)] shrink-0 mt-0.5" />
              <div>
                <h1 className="text-[22px] font-bold">
                  {dict.checkout.orderConfirmed}
                </h1>
                <p className="text-[14px] text-[var(--cream-2)]/85 mt-1">
                  {dict.checkout.orderCode}:{" "}
                  <strong dir="ltr" className="font-mono text-[var(--gold-3)]">
                    {order.code}
                  </strong>
                  {" · "}
                  {dict.checkout.amountDue}:{" "}
                  <strong>{formatPrice(order.total, locale)}</strong>
                </p>
              </div>
            </div>
            <PrintButton label={dict.checkout.printInvoice} />
          </div>

          {/* Printable A4 ARABIC Tax Invoice (Law 181/2018 mandates Arabic invoices) */}
          <article
            dir="rtl"
            lang="ar"
            className="bg-[#FBF4E7] print:bg-white border border-[var(--goldline)] print:border-0 p-8 lg:p-10 rounded-[var(--r-sm)] text-[#1C1B18] space-y-6"
          >
            <div className="flex flex-wrap items-start justify-between gap-4 pb-6 border-b border-[var(--line)]">
              <div>
                <div dir="ltr" className="font-display-en text-[26px] tracking-[0.16em]">
                  V<span className="text-[var(--gold-2)]">Y</span>LORA PHARMA
                </div>
                <div className="text-[13.5px] font-bold mt-2">
                  {settings.companyNameAr}
                </div>
                <div className="text-[12.5px] text-[var(--muted)]">
                  {settings.addressAr}
                </div>
                <div className="text-[12px] text-[var(--ink-2)] mt-1">
                  رقم التسجيل الضريبي:{" "}
                  <span dir="ltr" className="font-mono">
                    {settings.taxRegNo}
                  </span>
                  {" · "}
                  السجل التجاري:{" "}
                  <span dir="ltr" className="font-mono">
                    {settings.commercialRegNo}
                  </span>
                </div>
              </div>
              <div className="text-start sm:text-end text-[13px] space-y-1">
                <div className="text-[16px] font-bold">فاتورة ضريبية</div>
                <div>
                  رقم الطلب:{" "}
                  <span dir="ltr" className="font-mono font-bold">
                    {order.code}
                  </span>
                </div>
                <div>
                  رقم الفاتورة:{" "}
                  <span dir="ltr" className="font-mono">
                    {order.invoiceNumber}
                  </span>
                </div>
                <div>التاريخ: {formatDate(order.placedAt, "ar")}</div>
                <div className="font-bold text-[var(--green)]">
                  طريقة الدفع: الدفع عند الاستلام
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-[13.5px]">
              <div>
                <div className="text-[11.5px] text-[var(--muted)] mb-1">بيانات العميل</div>
                <div className="font-bold">{order.customerName}</div>
                <div dir="ltr" className="text-end font-mono text-[13px]">
                  {order.phone}
                </div>
              </div>
              <div>
                <div className="text-[11.5px] text-[var(--muted)] mb-1">عنوان التوصيل</div>
                <div>
                  {getGovernorateLabel(order.governorate, "ar")} — {order.city}
                </div>
                <div>{order.address}</div>
              </div>
            </div>

            <table className="w-full border-collapse text-[13.5px]">
              <thead>
                <tr className="border-y border-[var(--goldline)] bg-[var(--cream-3)]/50">
                  <th className="py-2.5 px-3 text-start">الصنف</th>
                  <th className="py-2.5 px-3 text-center">الكمية</th>
                  <th className="py-2.5 px-3 text-end">سعر الوحدة</th>
                  <th className="py-2.5 px-3 text-end">ض.ق.م (١٤٪)</th>
                  <th className="py-2.5 px-3 text-end">الإجمالي</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--line)]">
                {items.map((item) => (
                  <tr key={item.id}>
                    <td className="py-3 px-3">
                      <div className="font-medium">{item.nameAr}</div>
                      <div dir="ltr" className="text-[11px] font-mono text-[var(--muted)] text-end">
                        {item.sku}
                      </div>
                    </td>
                    <td className="py-3 px-3 text-center">{item.qty}</td>
                    <td className="py-3 px-3 text-end">
                      <Price amount={item.unitPrice} locale="ar" size="sm" />
                    </td>
                    <td className="py-3 px-3 text-end">
                      <Price amount={item.vat} locale="ar" size="sm" />
                    </td>
                    <td className="py-3 px-3 text-end">
                      <Price amount={item.lineTotal} locale="ar" size="sm" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="flex flex-col items-end space-y-1.5 pt-4 border-t border-[var(--goldline)] text-[14px]">
              <div className="flex justify-between w-64">
                <span>المجموع الفرعي:</span>
                <span>{formatPrice(order.subtotal, "ar")}</span>
              </div>
              <div className="flex justify-between w-64 text-[12.5px] text-[var(--muted)]">
                <span>شامل ضريبة القيمة المضافة:</span>
                <span>{formatPrice(order.vat, "ar")}</span>
              </div>
              <div className="flex justify-between w-64">
                <span>الشحن:</span>
                <span>
                  {order.shipping === 0 ? "مجاني" : formatPrice(order.shipping, "ar")}
                </span>
              </div>
              <div className="flex justify-between w-64 pt-2 border-t border-[var(--line)] font-bold text-[17px]">
                <span>الإجمالي المستحق:</span>
                <span>{formatPrice(order.total, "ar")}</span>
              </div>
            </div>

            <div className="pt-5 border-t border-[var(--line)] text-[12px] text-[var(--muted)] leading-relaxed">
              وفقًا لقانون حماية المستهلك المصري رقم ١٨١ لسنة ٢٠١٨، يحق للمستهلك الانسحاب وإرجاع
              المنتجات غير المفتوحة وفي عبوتها الأصلية خلال ١٤ يومًا من تاريخ الاستلام.
              هذه الفاتورة صالحة مع الدفع نقدًا عند التسليم فقط.
            </div>
          </article>
        </div>
      </section>
    </StorefrontShell>
  );
}
