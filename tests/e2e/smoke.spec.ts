import { test, expect } from "@playwright/test";

test("AR and EN home pages render with proper dir", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page.locator("h1")).toContainText("علمٌ دقيق.");

  await page.goto("/en");
  await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
  await expect(page.locator("h1")).toContainText("Science, precisely.");
});

test("POST /api/cart strictly rejects prescription medicine with 422", async ({
  request,
}) => {
  const res = await request.post("/api/cart", {
    data: { productId: "prod-rx-vylorstat", qty: 1 },
  });
  expect(res.status()).toBe(422);
  const body = await res.json();
  expect(body.error).toContain("هذا المنتج غير متاح للشراء عبر الموقع");
});

test("POST /api/cart strictly rejects pharmacy_only product with 422", async ({
  request,
}) => {
  const res = await request.post("/api/cart", {
    data: { productId: "prod-omega-3-plus", qty: 1 },
  });
  expect(res.status()).toBe(422);
});

test("POST /api/cart rejects out-of-stock buy product with 422", async ({
  request,
}) => {
  const res = await request.post("/api/cart", {
    data: { productId: "prod-magnesium-glycinate", qty: 1 },
  });
  expect(res.status()).toBe(422);
});

test("Admin login screen loads", async ({ page }) => {
  await page.goto("/admin/login");
  await expect(page.locator("text=دخول لوحة الإدارة")).toBeVisible();
});
