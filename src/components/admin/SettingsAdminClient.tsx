"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Field, Textarea } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import type { SiteSettings } from "@/lib/queries";

export function SettingsAdminClient({ initial }: { initial: SiteSettings }) {
  const router = useRouter();
  const [form, setForm] = React.useState(initial);
  const [saving, setSaving] = React.useState(false);
  const [saved, setSaved] = React.useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          freeShippingThreshold: Number(form.freeShippingThreshold) || 750,
        }),
      });
      if (res.ok) {
        setSaved(true);
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-4xl">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-[26px] font-bold">الإعدادات العامة</h1>
        <Button type="submit" variant="gold" disabled={saving}>
          {saving ? "جارٍ الحفظ…" : "حفظ الإعدادات"}
        </Button>
      </div>
      {saved && <p className="text-[13.5px] text-[var(--green)]">تم حفظ الإعدادات بنجاح.</p>}

      <div className="bg-[var(--cream-2)] border border-[var(--line)] rounded-[var(--r-sm)] p-6 space-y-4">
        <h2 className="text-[17px] font-bold text-[var(--gold)]">بيانات الشركة والضرائب</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="الاسم القانوني (عربي)" value={form.companyNameAr} onChange={(e) => setForm({ ...form, companyNameAr: e.target.value })} />
          <Field label="Legal Name (EN)" dir="ltr" value={form.companyNameEn} onChange={(e) => setForm({ ...form, companyNameEn: e.target.value })} />
          <Field label="السجل التجاري (س.ت)" dir="ltr" value={form.commercialRegNo} onChange={(e) => setForm({ ...form, commercialRegNo: e.target.value })} />
          <Field label="التسجيل الضريبي (ض.ر)" dir="ltr" value={form.taxRegNo} onChange={(e) => setForm({ ...form, taxRegNo: e.target.value })} />
          <Field label="الهاتف" dir="ltr" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <Field label="البريد الإلكتروني" dir="ltr" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <Field label="العنوان (عربي)" value={form.addressAr} onChange={(e) => setForm({ ...form, addressAr: e.target.value })} />
          <Field label="Address (EN)" dir="ltr" value={form.addressEn} onChange={(e) => setForm({ ...form, addressEn: e.target.value })} />
        </div>
      </div>

      <div className="bg-[var(--cream-2)] border border-[var(--line)] rounded-[var(--r-sm)] p-6 space-y-4">
        <h2 className="text-[17px] font-bold text-[var(--gold)]">الشريط العلوي والشحن</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Field label="رسالة ١ (عربي)" value={form.announcement1Ar} onChange={(e) => setForm({ ...form, announcement1Ar: e.target.value })} />
          <Field label="رسالة ٢ (عربي)" value={form.announcement2Ar} onChange={(e) => setForm({ ...form, announcement2Ar: e.target.value })} />
          <Field label="رسالة ٣ (عربي)" value={form.announcement3Ar} onChange={(e) => setForm({ ...form, announcement3Ar: e.target.value })} />
        </div>
        <Field label="حد الشحن المجاني (ج.م)" type="number" value={form.freeShippingThreshold} onChange={(e) => setForm({ ...form, freeShippingThreshold: Number(e.target.value) })} />
        <Textarea label="النص القانوني النهائي لسياسة الأدوية [CLIENT INPUT]" value={form.legalPolicySlotAr} onChange={(e) => setForm({ ...form, legalPolicySlotAr: e.target.value })} />
      </div>

      <div className="bg-[var(--cream-2)] border border-[var(--line)] rounded-[var(--r-sm)] p-6 space-y-4">
        <h2 className="text-[17px] font-bold text-[var(--gold)]">أرقام شريط الثقة</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <Field label="رقم ١" value={form.stat1Value} onChange={(e) => setForm({ ...form, stat1Value: e.target.value })} />
          <Field label="رقم ٢" value={form.stat2Value} onChange={(e) => setForm({ ...form, stat2Value: e.target.value })} />
          <Field label="رقم ٣" value={form.stat3Value} onChange={(e) => setForm({ ...form, stat3Value: e.target.value })} />
          <Field label="رقم ٤" value={form.stat4Value} onChange={(e) => setForm({ ...form, stat4Value: e.target.value })} />
        </div>
      </div>
    </form>
  );
}
