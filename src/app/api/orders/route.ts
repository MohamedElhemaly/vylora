import { NextResponse } from "next/server";
import { eq, and, gte, sql } from "drizzle-orm";
import { z } from "zod";
import { ulid } from "ulid";
import { db } from "@/db";
import {
  orders,
  orderItems,
  orderEvents,
  products,
  categories,
  cartItems,
} from "@/db/schema";
import { getCartId } from "@/lib/cart-cookie";
import { getSiteSettings } from "@/lib/queries";
import {
  EGYPTIAN_MOBILE_REGEX,
  EGYPT_GOVERNORATES,
  getShippingFeeForGovernorate,
} from "@/lib/constants";
import {
  assertBuyable,
  assertStockAvailable,
  NotBuyableError,
  OutOfStockError,
} from "@/lib/guards";
import { computeVatFromGross } from "@/lib/format";
import { nextOrderCode } from "@/lib/audit";

const checkoutSchema = z.object({
  customerName: z.string().trim().min(2, "الاسم بالكامل مطلوب").max(120),
  phone: z
    .string()
    .trim()
    .regex(
      EGYPTIAN_MOBILE_REGEX,
      "أدخل رقم موبايل مصري صحيح (١١ رقمًا يبدأ بـ 010/011/012/015)"
    ),
  governorate: z
    .string()
    .refine(
      (g) => EGYPT_GOVERNORATES.some((gov) => gov.id === g),
      "يرجى اختيار المحافظة"
    ),
  city: z.string().trim().min(2, "المدينة / المركز مطلوب").max(100),
  address: z.string().trim().min(6, "العنوان بالتفصيل مطلوب").max(400),
  notes: z.string().trim().max(300).optional().default(""),
  acceptTerms: z.literal(true, {
    errorMap: () => ({ message: "يجب الموافقة على الشروط وسياسة الإرجاع" }),
  }),
  // Optional direct items override for API testing; still strictly re-priced & guarded
  directItems: z
    .array(
      z.object({
        productId: z.string().min(1),
        qty: z.number().int().min(1).max(99),
      })
    )
    .optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = checkoutSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            Object.values(parsed.error.flatten().fieldErrors).flat()[0] ||
            "يرجى مراجعة بيانات التوصيل",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const cartId = await getCartId(false);

    let requestedItems: { productId: string; qty: number }[] = [];
    if (data.directItems && data.directItems.length > 0) {
      requestedItems = data.directItems;
    } else if (cartId) {
      const ciRows = await db
        .select({
          productId: cartItems.productId,
          qty: cartItems.qty,
        })
        .from(cartItems)
        .where(eq(cartItems.cartId, cartId));
      requestedItems = ciRows;
    }

    if (requestedItems.length === 0) {
      return NextResponse.json(
        { error: "سلتك فارغة. أضف منتجًا أولًا." },
        { status: 422 }
      );
    }

    const siteSettings = await getSiteSettings();
    const validatedLines: {
      productId: string;
      nameAr: string;
      nameEn: string;
      sku: string;
      qty: number;
      unitPrice: number;
      vat: number;
      lineTotal: number;
    }[] = [];

    // Re-price every single item from the database & enforce sale_mode + stock guards
    for (const reqItem of requestedItems) {
      const rows = await db
        .select({ p: products, c: categories })
        .from(products)
        .innerJoin(categories, eq(products.categoryId, categories.id))
        .where(eq(products.id, reqItem.productId))
        .limit(1);

      if (rows.length === 0) {
        return NextResponse.json(
          { error: "أحد المنتجات غير موجود" },
          { status: 422 }
        );
      }

      const { p, c } = rows[0];
      assertBuyable({
        id: p.id,
        saleMode: p.saleMode,
        overridesCategoryMode: p.overridesCategoryMode,
        categorySaleMode: c.saleMode,
        stock: p.stock,
        status: p.status,
      });
      assertStockAvailable(p.stock, reqItem.qty);

      const lineTotal = p.price * reqItem.qty;
      validatedLines.push({
        productId: p.id,
        nameAr: p.nameAr,
        nameEn: p.nameEn,
        sku: p.sku,
        qty: reqItem.qty,
        unitPrice: p.price,
        vat: computeVatFromGross(lineTotal, p.vatRate),
        lineTotal,
      });
    }

    const subtotal = validatedLines.reduce((s, l) => s + l.lineTotal, 0);
    const vat = validatedLines.reduce((s, l) => s + l.vat, 0);
    const shipping = getShippingFeeForGovernorate(
      data.governorate,
      subtotal,
      siteSettings.freeShippingThreshold,
      siteSettings.shippingOverrides
    );
    const total = subtotal + shipping;

    // Decrement stock conditionally so concurrent/replayed out-of-stock requests fail
    for (const line of validatedLines) {
      const updated = await db
        .update(products)
        .set({
          stock: sql`${products.stock} - ${line.qty}`,
          updatedAt: new Date(),
        })
        .where(
          and(
            eq(products.id, line.productId),
            gte(products.stock, line.qty)
          )
        )
        .returning({ id: products.id });

      if (updated.length === 0) {
        throw new OutOfStockError(0, `نفد مخزون ${line.nameAr}`);
      }
    }

    const { code, invoiceNumber } = await nextOrderCode();
    const orderId = ulid();
    const now = new Date();

    await db.insert(orders).values({
      id: orderId,
      code,
      status: "new",
      customerName: data.customerName,
      phone: data.phone,
      governorate: data.governorate,
      city: data.city,
      address: data.address,
      notes: data.notes || "",
      subtotal,
      shipping,
      vat,
      total,
      paymentMethod: "cod",
      invoiceNumber,
      placedAt: now,
    });

    await db.insert(orderItems).values(
      validatedLines.map((l) => ({
        id: ulid(),
        orderId,
        ...l,
      }))
    );

    await db.insert(orderEvents).values({
      id: ulid(),
      orderId,
      status: "new",
      note: "تم استلام الطلب عبر الموقع — الدفع عند الاستلام",
      actorAdminId: null,
    });

    if (cartId && (!data.directItems || data.directItems.length === 0)) {
      await db.delete(cartItems).where(eq(cartItems.cartId, cartId));
    }

    return NextResponse.json(
      {
        code,
        phone: data.phone,
        total,
        subtotal,
        shipping,
        vat,
        paymentMethod: "cod",
        invoiceNumber,
      },
      { status: 201 }
    );
  } catch (err) {
    if (err instanceof NotBuyableError || err instanceof OutOfStockError) {
      return NextResponse.json(
        { error: err.message, code: err.code },
        { status: 422 }
      );
    }
    console.error("POST /api/orders error:", err);
    return NextResponse.json(
      { error: "تعذر إتمام الطلب، يرجى المحاولة لاحقًا" },
      { status: 500 }
    );
  }
}
