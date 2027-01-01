import { NextResponse } from "next/server";
import { eq, and } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { orders } from "@/db/schema";

const lookupSchema = z.object({
  code: z.string().trim().min(3),
  phone: z.string().trim().min(8),
});

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = lookupSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "أدخل رقم الطلب ورقم الموبايل" },
      { status: 400 }
    );
  }

  const normalizedCode = parsed.data.code.toUpperCase();
  const [order] = await db
    .select({ code: orders.code, phone: orders.phone })
    .from(orders)
    .where(and(eq(orders.code, normalizedCode), eq(orders.phone, parsed.data.phone)))
    .limit(1);

  if (!order) {
    return NextResponse.json(
      { error: "لم يتم العثور على طلب مطابق لهذه البيانات" },
      { status: 404 }
    );
  }

  return NextResponse.json({ code: order.code, phone: order.phone });
}
