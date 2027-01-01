"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Field } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [error, setError] = React.useState("");
  const [loading, setLoading] = React.useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "بيانات الدخول غير صحيحة");
        return;
      }
      router.push("/admin");
      router.refresh();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div dir="rtl" lang="ar" className="min-h-screen bg-[var(--ink)] flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-[var(--cream-2)] border border-[var(--goldline)] rounded-[var(--r-sm)] p-8 space-y-6 shadow-[var(--shadow-2)]">
        <div className="text-center">
          <div dir="ltr" className="font-display-en text-[28px] tracking-[0.18em] text-[var(--ink)]">
            V<span className="text-[var(--gold-2)]">Y</span>LORA
          </div>
          <p className="text-[13px] text-[var(--muted)] mt-1">دخول لوحة الإدارة</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Field
            id="email"
            label="البريد الإلكتروني"
            type="email"
            dir="ltr"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <Field
            id="password"
            label="كلمة المرور"
            type="password"
            dir="ltr"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          {error && (
            <p className="text-[13px] text-[#7E3124]" role="alert">
              {error}
            </p>
          )}
          <Button type="submit" variant="gold" size="lg" className="w-full" disabled={loading}>
            {loading ? "جارٍ التحقق…" : "تسجيل الدخول"}
          </Button>
        </form>
      </div>
    </div>
  );
}
