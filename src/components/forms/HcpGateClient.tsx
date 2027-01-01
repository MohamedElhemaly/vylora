"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Lock, CheckCircle2 } from "lucide-react";
import { Field } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import type { Locale } from "@/lib/constants";

export function HcpGateClient({ locale }: { locale: Locale }) {
  const router = useRouter();
  const [mode, setMode] = React.useState<"login" | "register">("login");
  const [error, setError] = React.useState("");
  const [success, setSuccess] = React.useState("");
  const [busy, setBusy] = React.useState(false);

  // Login
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");

  // Register
  const [name, setName] = React.useState("");
  const [regEmail, setRegEmail] = React.useState("");
  const [regPassword, setRegPassword] = React.useState("");
  const [licenseNo, setLicenseNo] = React.useState("");
  const [syndicate, setSyndicate] = React.useState("");
  const [specialty, setSpecialty] = React.useState("");
  const [workplace, setWorkplace] = React.useState("");
  const [docFile, setDocFile] = React.useState<File | null>(null);

  const onLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const res = await fetch("/api/hcp/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "تعذر الدخول");
        return;
      }
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  const onRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setBusy(true);
    try {
      const fd = new FormData();
      fd.set("name", name);
      fd.set("email", regEmail);
      fd.set("password", regPassword);
      fd.set("licenseNo", licenseNo);
      fd.set("syndicate", syndicate);
      fd.set("specialty", specialty);
      fd.set("workplace", workplace);
      if (docFile) fd.set("document", docFile);

      const res = await fetch("/api/hcp/register", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "تعذر إرسال الطلب");
        return;
      }
      setSuccess(data.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto bg-[var(--cream-2)] border border-[var(--goldline)] rounded-[var(--r-sm)] overflow-hidden shadow-[var(--shadow-2)]">
      <div className="bg-[var(--green)] text-[var(--cream-2)] px-6 py-5 flex items-center gap-3">
        <Lock className="w-5 h-5 text-[var(--gold-3)] shrink-0" />
        <div>
          <h2 className="text-[18px] font-bold">
            {locale === "ar"
              ? "بوابة المتخصصين الصحيين"
              : "Healthcare Professionals Gate"}
          </h2>
          <p className="text-[12.5px] text-[var(--cream-2)]/80">
            {locale === "ar"
              ? "للأطباء والصيادلة المرخّصين فقط. لا أسعار ولا بيع إلكتروني."
              : "Licensed physicians and pharmacists only. Reference data, no prices."}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 border-b border-[var(--line)] text-[13.5px] font-medium">
        <button
          type="button"
          onClick={() => {
            setMode("login");
            setError("");
            setSuccess("");
          }}
          className={`py-3 cursor-pointer ${
            mode === "login"
              ? "bg-[var(--cream)] text-[var(--ink)] border-b-2 border-[var(--gold)]"
              : "text-[var(--muted)]"
          }`}
        >
          {locale === "ar" ? "تسجيل الدخول" : "Sign In"}
        </button>
        <button
          type="button"
          onClick={() => {
            setMode("register");
            setError("");
            setSuccess("");
          }}
          className={`py-3 cursor-pointer ${
            mode === "register"
              ? "bg-[var(--cream)] text-[var(--ink)] border-b-2 border-[var(--gold)]"
              : "text-[var(--muted)]"
          }`}
        >
          {locale === "ar" ? "طلب صلاحية دخول" : "Request Access"}
        </button>
      </div>

      <div className="p-6 lg:p-8">
        {success ? (
          <div className="text-center space-y-3 py-4">
            <CheckCircle2 className="w-9 h-9 text-[var(--green)] mx-auto" />
            <p className="text-[15px] text-[var(--ink)]">{success}</p>
          </div>
        ) : mode === "login" ? (
          <form onSubmit={onLogin} className="space-y-4">
            <Field
              id="hcp-email"
              label={locale === "ar" ? "البريد الإلكتروني" : "Email"}
              type="email"
              dir="ltr"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <Field
              id="hcp-pass"
              label={locale === "ar" ? "كلمة المرور" : "Password"}
              type="password"
              dir="ltr"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            {error && <p className="text-[13px] text-[#7E3124]">{error}</p>}
            <Button type="submit" variant="gold" className="w-full" disabled={busy}>
              {locale === "ar" ? "دخول إلى الكتالوج المرجعي" : "Enter Reference Catalogue"}
            </Button>
            <p className="text-[11.5px] text-[var(--muted)] pt-2 border-t border-[var(--line)]">
              {locale === "ar"
                ? "حساب تجريبي معتمد: hcp@vylorapharma.eg / HcpDemo!2027"
                : "Demo approved account: hcp@vylorapharma.eg / HcpDemo!2027"}
            </p>
          </form>
        ) : (
          <form onSubmit={onRegister} className="space-y-4">
            <Field
              id="r-name"
              label={locale === "ar" ? "الاسم بالكامل" : "Full Name"}
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field
                id="r-email"
                label={locale === "ar" ? "البريد الإلكتروني" : "Email"}
                type="email"
                dir="ltr"
                value={regEmail}
                onChange={(e) => setRegEmail(e.target.value)}
                required
              />
              <Field
                id="r-pass"
                label={locale === "ar" ? "كلمة المرور" : "Password"}
                type="password"
                dir="ltr"
                value={regPassword}
                onChange={(e) => setRegPassword(e.target.value)}
                required
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field
                id="r-license"
                label={locale === "ar" ? "رقم القيد / الترخيص" : "License Number"}
                dir="ltr"
                value={licenseNo}
                onChange={(e) => setLicenseNo(e.target.value)}
                required
              />
              <Field
                id="r-syndicate"
                label={locale === "ar" ? "النقابة" : "Syndicate"}
                value={syndicate}
                onChange={(e) => setSyndicate(e.target.value)}
                required
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field
                id="r-spec"
                label={locale === "ar" ? "التخصص" : "Specialty"}
                value={specialty}
                onChange={(e) => setSpecialty(e.target.value)}
                required
              />
              <Field
                id="r-work"
                label={locale === "ar" ? "جهة العمل" : "Workplace"}
                value={workplace}
                onChange={(e) => setWorkplace(e.target.value)}
                required
              />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="r-doc" className="text-[13px] font-medium text-[var(--ink-2)]">
                {locale === "ar" ? "صورة الكارنيه أو الترخيص (اختياري)" : "License Document (optional)"}
              </label>
              <input
                id="r-doc"
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={(e) => setDocFile(e.target.files?.[0] || null)}
                className="text-[13px] text-[var(--muted)]"
              />
            </div>
            {error && <p className="text-[13px] text-[#7E3124]">{error}</p>}
            <Button type="submit" variant="gold" className="w-full" disabled={busy}>
              {locale === "ar" ? "إرسال طلب التحقق" : "Submit Verification Request"}
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}
