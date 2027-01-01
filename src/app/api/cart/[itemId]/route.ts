import { NextResponse } from "next/server";
import { eq, and } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { cartItems, products, categories } from "@/db/schema";
import { getCartId } from "@/lib/cart-cookie";
import { getHydratedCart } from "@/lib/queries";
import {
  assertBuyable,
  assertStockAvailable,
  NotBuyableError,
  OutOfStockError,
} from "@/lib/guards";

const patchSchema = z.object({
  qty: z.number().int().min(1).max(99),
});

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ itemId: string }> }
) {
  try {
    const cartId = await getCartId(false);
    if (!cartId) {
      return NextResponse.json({ error: "السلة غير موجودة" }, { status: 404 });
    }
    const { itemId } = await params;
    const body = await req.json();
    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "الكمية غير صالحة" }, { status: 400 });
    }

    const rows = await db
      .select({ ci: cartItems, p: products, c: categories })
      .from(cartItems)
      .innerJoin(products, eq(cartItems.productId, products.id))
      .innerJoin(categories, eq(products.categoryId, categories.id))
      .where(and(eq(cartItems.id, itemId), eq(cartItems.cartId, cartId)))
      .limit(1);

    if (rows.length === 0) {
      return NextResponse.json({ error: "العنصر غير موجود" }, { status: 404 });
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
    assertStockAvailable(p.stock, parsed.data.qty);

    await db
      .update(cartItems)
      .set({ qty: parsed.data.qty, unitPriceSnapshot: p.price, updatedAt: new Date() })
      .where(eq(cartItems.id, itemId));

    const hydrated = await getHydratedCart(cartId);
    return NextResponse.json(hydrated);
  } catch (err) {
    if (err instanceof NotBuyableError || err instanceof OutOfStockError) {
      return NextResponse.json(
        { error: err.message, code: err.code },
        { status: 422 }
      );
    }
    return NextResponse.json({ error: "خطأ في التحديث" }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ itemId: string }> }
) {
  const cartId = await getCartId(false);
  if (!cartId) {
    return NextResponse.json({ error: "السلة غير موجودة" }, { status: 404 });
  }
  const { itemId } = await params;
  await db
    .delete(cartItems)
    .where(and(eq(cartItems.id, itemId), eq(cartItems.cartId, cartId)));
  const hydrated = await getHydratedCart(cartId);
  return NextResponse.json(hydrated);
}
