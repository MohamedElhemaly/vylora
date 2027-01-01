import { describe, it, expect } from "vitest";
import {
  assertBuyable,
  assertStockAvailable,
  resolveEffectiveSaleMode,
  NotBuyableError,
  OutOfStockError,
} from "@/lib/guards";
import { checkMarketingClaims, violationsSignature } from "@/lib/claims";
import {
  EGYPTIAN_MOBILE_REGEX,
  getShippingFeeForGovernorate,
} from "@/lib/constants";
import { computeVatFromGross } from "@/lib/format";

describe("sale_mode guards (non-negotiable)", () => {
  it("allows buy mode when published", () => {
    expect(() =>
      assertBuyable({
        id: "p1",
        saleMode: "buy",
        overridesCategoryMode: true,
        categorySaleMode: "buy",
        status: "published",
      })
    ).not.toThrow();
  });

  it("rejects pharmacy_only with 422 NotBuyableError", () => {
    expect(() =>
      assertBuyable({
        id: "p2",
        saleMode: "pharmacy_only",
        overridesCategoryMode: true,
        categorySaleMode: "buy",
        status: "published",
      })
    ).toThrowError(NotBuyableError);
  });

  it("rejects reference (prescription) medicines with 422 NotBuyableError", () => {
    expect(() =>
      assertBuyable({
        id: "p3",
        saleMode: "reference",
        overridesCategoryMode: false,
        categorySaleMode: "reference",
        status: "published",
      })
    ).toThrowError(NotBuyableError);
  });

  it("rejects hidden products with 422 NotBuyableError", () => {
    expect(() =>
      assertBuyable({
        id: "p4",
        saleMode: "hidden",
        overridesCategoryMode: true,
        categorySaleMode: "buy",
        status: "published",
      })
    ).toThrowError(NotBuyableError);
  });

  it("blocks checkout if category default mode flipped to pharmacy_only after add-to-cart", () => {
    const modeAfterFlip = resolveEffectiveSaleMode({
      saleMode: "buy",
      overridesCategoryMode: false,
      categorySaleMode: "pharmacy_only",
    });
    expect(modeAfterFlip).toBe("pharmacy_only");

    expect(() =>
      assertBuyable({
        id: "p5",
        saleMode: "buy",
        overridesCategoryMode: false,
        categorySaleMode: "pharmacy_only",
        status: "published",
      })
    ).toThrowError(NotBuyableError);
  });

  it("rejects unpublished draft products even if sale_mode is buy", () => {
    expect(() =>
      assertBuyable({
        id: "p6",
        saleMode: "buy",
        status: "draft",
      })
    ).toThrowError(NotBuyableError);
  });
});

describe("stock guard", () => {
  it("allows quantity within stock", () => {
    expect(() => assertStockAvailable(10, 3)).not.toThrow();
  });

  it("rejects out-of-stock or excessive quantity", () => {
    expect(() => assertStockAvailable(0, 1)).toThrowError(OutOfStockError);
    expect(() => assertStockAvailable(2, 5)).toThrowError(OutOfStockError);
    expect(() => assertStockAvailable(5, 0)).toThrowError(OutOfStockError);
  });
});

describe("marketing claims checker (AR & EN)", () => {
  it("flags banned Arabic medical claims", () => {
    const found = checkMarketingClaims({
      descriptionAr: "هذا الكريم يعالج الالتهاب ويمنع التجاعيد خلال أيام.",
    });
    expect(found.some((v) => v.term === "يعالج")).toBe(true);
    expect(found.some((v) => v.term === "يمنع التجاعيد")).toBe(true);
  });

  it("flags banned English medical claims", () => {
    const found = checkMarketingClaims({
      descriptionEn: "An anti-acne formula designed to cure irritation.",
    });
    expect(found.some((v) => v.term === "anti-acne")).toBe(true);
    expect(found.some((v) => v.term === "cure")).toBe(true);
  });

  it("allows compliant cosmetic care language", () => {
    const found = checkMarketingClaims({
      descriptionAr: "سيروم مرطب يحمي من الجفاف ويترك البشرة ناعمة ومشرقة.",
      descriptionEn: "Lightweight serum leaving skin feeling soft and hydrated.",
    });
    expect(found).toHaveLength(0);
  });

  it("builds deterministic signature for override audit", () => {
    const v1 = checkMarketingClaims({ descriptionAr: "علاج فعّال" });
    const v2 = checkMarketingClaims({ descriptionAr: "علاج يومي" });
    expect(violationsSignature(v1)).toBe(violationsSignature(v2));
  });
});

describe("Egypt phone, shipping & VAT helpers", () => {
  it("validates Egyptian mobile numbers", () => {
    expect(EGYPTIAN_MOBILE_REGEX.test("01012345678")).toBe(true);
    expect(EGYPTIAN_MOBILE_REGEX.test("01112345678")).toBe(true);
    expect(EGYPTIAN_MOBILE_REGEX.test("01212345678")).toBe(true);
    expect(EGYPTIAN_MOBILE_REGEX.test("01512345678")).toBe(true);
    expect(EGYPTIAN_MOBILE_REGEX.test("01312345678")).toBe(false);
    expect(EGYPTIAN_MOBILE_REGEX.test("0101234")).toBe(false);
  });

  it("applies free shipping threshold correctly", () => {
    expect(getShippingFeeForGovernorate("cairo", 400, 750)).toBe(50);
    expect(getShippingFeeForGovernorate("cairo", 750, 750)).toBe(0);
    expect(getShippingFeeForGovernorate("alexandria", 900, 750)).toBe(0);
  });

  it("extracts 14% VAT from gross price", () => {
    expect(computeVatFromGross(114, 0.14)).toBe(14);
    expect(computeVatFromGross(480, 0.14)).toBe(59);
  });
});
