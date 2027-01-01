"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Banknote, CheckCircle2 } from "lucide-react";
import { Field, Select, Textarea, Checkbox } from "@/components/ui/Field";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Price } from "@/components/ui/Price";
import { EmptyState } from "@/components/ui/TableAndEmpty";
import { useCart } from "@/components/cart/CartContext";
import {
  EGYPT_GOVERNORATES,
  EGYPTIAN_MOBILE_REGEX,
  getShippingFeeForGovernorate,
  type Locale,
} from "@/lib/constants";
import { getDictionary } from "@/i18n";
import { localeHref } from "@/lib/format";

export function CheckoutClient({
  locale,
  freeShippingThreshold,
  shippingOverrides,
  codNote,
}: {
  locale: Locale;
  freeShippingThreshold: number;
  shippingOverrides: Record<string, number>;
  codNote: string;
}) {
  const dict = getDictionary(locale);
  const router = useRouter();
  const { cart, refreshCart, showToast } = useCart();

  const [customerName, setCustomerName] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [governorate, setGovernorate] = React.useState("");
  const [city, setCity] = React.useState("");
  const [address, setAddress] = React.useState("");
  const [notes, setNotes] = React.useState("");
  const [acceptTerms, setAcceptTerms] = React.useState(false);
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [submitting, setSubmitting] = React.useState(false);

  // Order lookup
  const [lookupCode, setLookupCode] = React.useState("");
  const [lookupPhone, setLookupPhone] = React.useState("");
  const [lookupError, setLookupError] = React.useState("");

  const shippingFee = governorate
    ? getShippingFeeForGovernorate(
        governorate,
        cart.subtotal,
        freeShippingThreshold,
        shippingOverrides
      )
    : 0;

  const grandTotal = cart.subtotal + shippingFee;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (customerName.trim().length < 2) nextErrors.customerName = dict.common.required;
    if (!EGYPTIAN_MOBILE_REGEX.test(phone.trim())) nextErrors.phone = dict.errors.invalidPhone;
    if (!governorate) nextErrors.governorate = dict.common.required;
    if (city.trim().length < 2) nextErrors.city = dict.common.required;
    if (address.trim().length < 6) nextErrors.address = dict.common.required;
    if (!acceptTerms) nextErrors.acceptTerms = dict.errors.acceptTerms;

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          phone,
          governorate,
          city,
          address,
          notes,
          acceptTerms,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || dict.errors.generic, "error");
        return;
      }
      await refreshCart();
      router.push(
        `${localeHref(`/order/${data.code}`, locale)}?phone=${encodeURIComponent(data.phone)}`
      );
    } catch {
      showToast(dict.errors.generic, "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLookupError("");
    const res = await fetch("/api/orders/lookup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: lookupCode, phone: lookupPhone }),
    });
    const data = await res.json();
    if (!res.ok) {
      setLookupError(data.error || dict.errors.generic);
      return;
    }
    router.push(
      `${localeHref(`/order/${data.code}`, locale)}?phone=${encodeURIComponent(data.phone)}`
    );
  };

  return (
    <div className="space-y-14">
      {/* Stepper */}
      <ol className="grid grid-cols-3 border border-[var(--goldline)] rounded-[var(--r-sm)] overflow-hidden bg-[var(--cream-2)] text-[13px]">
        {[
          { n: "1", label: dict.checkout.stepCart, active: false, done: true },
          { n: "2", label: dict.checkout.stepDelivery, active: true, done: false },
          { n: "3", label: dict.checkout.stepConfirm, active: false, done: false },
        ].map((step) => (
          <li
            key={step.n}
            className={`px-4 py-3 flex items-center justify-center gap-2 border-e last:border-e-0 border-[var(--line)] ${
              step.active
                ? "bg-[var(--ink)] text-[var(--gold-3)] font-medium"
                : step.done
                ? "text-[var(--green)]"
                : "text-[var(--muted)]"
            }`}
          >
            {step.done && <CheckCircle2 className="w-4 h-4 shrink-0" />}
            <span>{step.label}</span>
          </li>
        ))}
      </ol>

      {cart.items.length === 0 ? (
        <div className="bg-[var(--cream-2)] border border-[var(--line)] rounded-[var(--r-sm)] p-8">
          <EmptyState
            message={dict.cart.empty}
            action={
              <ButtonLink href={localeHref("/shop", locale)} variant="gold">
                {dict.cart.emptyAction}
              </ButtonLink>
            }
          />
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          noValidate
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
        >
          {/* Delivery form */}
          <div className="lg:col-span-7 space-y-6 bg-[var(--cream-2)] border border-[var(--line)] rounded-[var(--r-sm)] p-6 lg:p-8">
            <h2 className="text-[20px] font-bold text-[var(--ink)]">
              {dict.checkout.stepDelivery}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field
                id="customerName"
                label={dict.checkout.fullName}
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                error={errors.customerName}
                required
              />
              <Field
                id="phone"
                label={dict.checkout.phone}
                type="tel"
                dir="ltr"
                placeholder="01012345678"
                hint={dict.checkout.phoneHint}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                error={errors.phone}
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Select
                id="governorate"
                label={dict.checkout.governorate}
                value={governorate}
                onChange={(e) => setGovernorate(e.target.value)}
                error={errors.governorate}
                required
              >
                <option value="">{dict.checkout.selectGovernorate}</option>
                {EGYPT_GOVERNORATES.map((g) => (
                  <option key={g.id} value={g.id}>
                    {locale === "ar" ? g.ar : g.en}
                  </option>
                ))}
              </Select>
              <Field
                id="city"
                label={dict.checkout.city}
                value={city}
                onChange={(e) => setCity(e.target.value)}
                error={errors.city}
                required
              />
            </div>

            <Textarea
              id="address"
              label={dict.checkout.address}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              error={errors.address}
              required
            />

            <Textarea
              id="notes"
              label={dict.checkout.notes}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
            />

            {/* Payment block — COD only, NO card fields */}
            <div className="p-5 bg-[var(--cream-3)] border border-[var(--goldline)] rounded-[var(--r-sm)]">
              <div className="flex items-center gap-2.5 text-[16px] font-bold text-[var(--ink)]">
                <Banknote className="w-5 h-5 text-[var(--gold)] shrink-0" />
                <span>{dict.checkout.paymentTitle}</span>
              </div>
              <p className="mt-2 text-[13.5px] text-[var(--ink-2)] leading-relaxed">
                {codNote}
              </p>
            </div>

            <Checkbox
              id="acceptTerms"
              checked={acceptTerms}
              onChange={(e) => setAcceptTerms(e.target.checked)}
              label={dict.checkout.acceptTerms}
              error={errors.acceptTerms}
            />
          </div>

          {/* Sticky Summary */}
          <aside className="lg:col-span-5 lg:sticky lg:top-28 bg-[var(--cream-2)] border border-[var(--goldline)] rounded-[var(--r-sm)] p-6 lg:p-7 space-y-5 shadow-[var(--shadow-1)]">
            <h2 className="text-[18px] font-bold text-[var(--ink)] pb-3 border-b border-[var(--line)]">
              {dict.cart.title}
            </h2>

            <ul className="divide-y divide-[var(--line)]">
              {cart.items.map((item) => (
                <li key={item.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-[14px] font-medium text-[var(--ink)] truncate">
                      {locale === "ar" ? item.nameAr : item.nameEn}
                    </div>
                    <div className="text-[12px] text-[var(--muted)]">× {item.qty}</div>
                  </div>
                  <Price amount={item.lineTotal} locale={locale} size="sm" />
                </li>
              ))}
            </ul>

            <div className="space-y-2 pt-3 border-t border-[var(--line)] text-[14px]">
              <div className="flex items-center justify-between">
                <span className="text-[var(--muted)]">{dict.common.subtotal}</span>
                <Price amount={cart.subtotal} locale={locale} size="sm" />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[var(--muted)]">{dict.common.shipping}</span>
                {governorate ? (
                  shippingFee === 0 ? (
                    <span className="text-[var(--green)] font-medium">
                      {dict.common.freeShipping}
                    </span>
                  ) : (
                    <Price amount={shippingFee} locale={locale} size="sm" />
                  )
                ) : (
                  <span className="text-[12px] text-[var(--muted)]">
                    {dict.cart.shippingAtCheckout}
                  </span>
                )}
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-[var(--goldline)]">
                <span className="font-bold text-[16px]">{dict.common.total}</span>
                <Price amount={grandTotal} locale={locale} size="md" />
              </div>
              <p className="text-[11.5px] text-[var(--muted)]">
                {dict.common.vatIncluded}
              </p>
            </div>

            <Button
              type="submit"
              variant="gold"
              size="lg"
              disabled={submitting}
              className="w-full"
            >
              {submitting ? dict.common.loading : dict.checkout.confirmButton}
            </Button>

            <p className="text-[12px] text-[var(--muted)] leading-relaxed">
              {dict.checkout.confirmNote}
            </p>
          </aside>
        </form>
      )}

      {/* Order lookup */}
      <section
        id="lookup"
        className="bg-[var(--cream-3)] border border-[var(--goldline)] rounded-[var(--r-sm)] p-6 lg:p-8"
      >
        <h2 className="text-[18px] font-bold text-[var(--ink)] mb-4">
          {dict.checkout.lookupTitle}
        </h2>
        <form
          onSubmit={handleLookup}
          className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end"
        >
          <Field
            id="lookupCode"
            label={dict.checkout.orderCode}
            placeholder="VY-1042"
            dir="ltr"
            value={lookupCode}
            onChange={(e) => setLookupCode(e.target.value)}
            required
          />
          <Field
            id="lookupPhone"
            label={dict.checkout.phone}
            placeholder="01012345678"
            dir="ltr"
            value={lookupPhone}
            onChange={(e) => setLookupPhone(e.target.value)}
            required
          />
          <Button type="submit" variant="dark">
            {dict.checkout.lookupButton}
          </Button>
        </form>
        {lookupError && (
          <p className="mt-3 text-[13px] text-[#7E3124]" role="alert">
            {lookupError}
          </p>
        )}
      </section>
    </div>
  );
}
