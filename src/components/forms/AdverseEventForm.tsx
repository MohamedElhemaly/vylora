"use client";

import * as React from "react";
import { CheckCircle2 } from "lucide-react";
import { Field, Select, Textarea } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import type { Locale } from "@/lib/constants";

export function AdverseEventForm({ locale }: { locale: Locale }) {
  const [reporterName, setReporterName] = React.useState("");
  const [reporterPhone, setReporterPhone] = React.useState("");
  const [reporterEmail, setReporterEmail] = React.useState("");
  const [reporterType, setReporterType] = React.useState("patient");
  const [productName, setProductName] = React.useState("");
  const [batchNo, setBatchNo] = React.useState("");
  const [severity, setSeverity] = React.useState("mild");
  const [description, setDescription] = React.useState("");
  const [error, setError] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);
  const [refCode, setRefCode] = React.useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/adverse-events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reporterName,
          reporterPhone,
          reporterEmail,
          reporterType,
          productName,
          batchNo,
          severity,
          description,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "تعذر الإرسال");
        return;
      }
      setRefCode(data.refCode);
    } catch {
      setError("حدث خطأ أثناء الإرسال");
    } finally {
      setSubmitting(false);
    }
  };

  if (refCode) {
    return (
      <div className="bg-[var(--cream-2)] border border-[var(--goldline)] rounded-[var(--r-sm)] p-8 text-center space-y-4">
        <CheckCircle2 className="w-10 h-10 text-[var(--green)] mx-auto" />
        <h2 className="text-[22px] font-bold text-[var(--ink)]">
          {locale === "ar"
            ? "تم تسجيل البلاغ بنجاح"
            : "Report submitted successfully"}
        </h2>
        <p className="text-[14.5px] text-[var(--muted)]">
          {locale === "ar"
            ? "وصل بلاغك إلى مسؤول اليقظة الدوائية. احتفظ برقم المتابعة:"
            : "Your report has been forwarded to the Pharmacovigilance Officer. Reference number:"}
        </p>
        <div
          dir="ltr"
          className="inline-block px-6 py-3 bg-[var(--green)] text-[var(--gold-3)] font-mono text-[20px] rounded-[var(--r-sm)]"
        >
          {refCode}
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-[var(--cream-2)] border border-[var(--line)] rounded-[var(--r-sm)] p-6 lg:p-8 space-y-5"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field
          id="ae-name"
          label={locale === "ar" ? "اسم المُبلِّغ" : "Reporter Name"}
          value={reporterName}
          onChange={(e) => setReporterName(e.target.value)}
          required
        />
        <Field
          id="ae-phone"
          label={locale === "ar" ? "رقم الموبايل" : "Mobile Number"}
          dir="ltr"
          placeholder="01012345678"
          value={reporterPhone}
          onChange={(e) => setReporterPhone(e.target.value)}
          required
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field
          id="ae-email"
          label={locale === "ar" ? "البريد الإلكتروني (اختياري)" : "Email (optional)"}
          type="email"
          dir="ltr"
          value={reporterEmail}
          onChange={(e) => setReporterEmail(e.target.value)}
        />
        <Select
          id="ae-type"
          label={locale === "ar" ? "صفة المُبلِّغ" : "Reporter Type"}
          value={reporterType}
          onChange={(e) => setReporterType(e.target.value)}
        >
          <option value="patient">{locale === "ar" ? "مستهلك / مريض" : "Consumer / Patient"}</option>
          <option value="pharmacist">{locale === "ar" ? "صيدلي" : "Pharmacist"}</option>
          <option value="hcp">{locale === "ar" ? "طبيب / متخصص صحي" : "Physician / HCP"}</option>
        </Select>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Field
          id="ae-product"
          label={locale === "ar" ? "اسم المنتج" : "Product Name"}
          value={productName}
          onChange={(e) => setProductName(e.target.value)}
          required
        />
        <Field
          id="ae-batch"
          label={locale === "ar" ? "رقم التشغيلة (إن وُجد)" : "Batch No. (optional)"}
          dir="ltr"
          value={batchNo}
          onChange={(e) => setBatchNo(e.target.value)}
        />
        <Select
          id="ae-severity"
          label={locale === "ar" ? "نوع البلاغ" : "Report Category"}
          value={severity}
          onChange={(e) => setSeverity(e.target.value)}
        >
          <option value="mild">{locale === "ar" ? "أثر خفيف" : "Mild Event"}</option>
          <option value="moderate">{locale === "ar" ? "أثر متوسط" : "Moderate Event"}</option>
          <option value="severe">{locale === "ar" ? "أثر شديد" : "Severe Event"}</option>
          <option value="quality">{locale === "ar" ? "شكوى جودة عبوة" : "Quality Complaint"}</option>
        </Select>
      </div>

      <Textarea
        id="ae-desc"
        label={locale === "ar" ? "تفاصيل الأثر أو الشكوى" : "Event Details"}
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        rows={4}
        required
      />

      {error && (
        <p className="text-[13px] text-[#7E3124]" role="alert">
          {error}
        </p>
      )}

      <Button type="submit" variant="gold" size="lg" disabled={submitting}>
        {submitting
          ? locale === "ar"
            ? "جارٍ الإرسال…"
            : "Submitting…"
          : locale === "ar"
          ? "إرسال البلاغ"
          : "Submit Report"}
      </Button>
    </form>
  );
}
