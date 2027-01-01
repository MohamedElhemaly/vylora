import { NextResponse } from "next/server";
import { eq, and } from "drizzle-orm";
import { z } from "zod";
import { ulid } from "ulid";
import { db } from "@/db";
import { products, categories, cartItems } from "@/db/schema";
import { getCartId } from "@/lib/cart-cookie";
import { getHydratedCart } from "@/lib/queries";
import {
  assertBuyable,
  assertStockAvailable,
  NotBuyableError,
  OutOfStockError,
} from "@/lib/guards";

const addToCartSchema = z.object({
  productId: z.string().min(1),
  qty: z.number().int().min(1).max(99).default(1),
});

export async function GET() {
  const cartId = await getCartId(false);
  const cart = await getHydratedCart(cartId);
  return NextResponse.json(cart);
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = addToCartSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "بيانات غير صالحة", issues: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { productId, qty } = parsed.data;
    const rows = await db
      .select({ p: products, c: categories })
      .from(products)
      .innerJoin(categories, eq(products.categoryId, categories.id))
      .where(eq(products.id, productId))
      .limit(1);

    if (rows.length === 0) {
      return NextResponse.json(
        { error: "المنتج غير موجود" },
        { status: 404 }
      );
    }

    const { p, c } = rows[0];

    // NON-NEGOTIABLE SERVER GUARD: reject non-buyable products with 422
    assertBuyable({
      id: p.id,
      saleMode: p.saleMode,
      overridesCategoryMode: p.overridesCategoryMode,
      categorySaleMode: c.saleMode,
      stock: p.stock,
      status: p.status,
    });

    const cartId = (await getCartId(true))!;

    const [existingItem] = await db
      .select()
      .from(cartItems)
      .where(
        and(eq(cartItems.cartId, cartId), eq(cartItems.productId, productId))
      )
      .limit(1);

    const nextQty = (existingItem?.qty || 0) + qty;
    assertStockAvailable(p.stock, nextQty);

    if (existingItem) {
      await db
        .update(cartItems)
        .set({
          qty: nextQty,
          unitPriceSnapshot: p.price,
          updatedAt: new Date(),
        })
        .where(eq(cartItems.id, existingItem.id));
    } else {
      await db.insert(cartItems).values({
        id: ulid(),
        cartId,
        productId: p.id,
        qty: nextQty,
        unitPriceSnapshot: p.price,
      });
    }

    const hydrated = await getHydratedCart(cartId);
    return NextResponse.json(hydrated, { status: 200 });
  } catch (err) {
    if (err instanceof NotBuyableError) {
      return NextResponse.json(
        { error: err.message, code: err.code },
        { status: 422 }
      );
    }
    if (err instanceof OutOfStockError) {
      return NextResponse.json(
        { error: err.message, code: err.code },
        { status: 422 }
      );
    }
    console.error("POST /api/cart error:", err);
    return NextResponse.json(
      { error: "حدث خطأ غير متوقع" },
      { status: 500 }
    );
  }
}
