import { NextResponse } from "next/server";
import { eq, and } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { categories, products } from "@/db/schema";
import { requireAdmin, AuthError } from "@/lib/auth";
import { writeAuditLog } from "@/lib/audit";

const patchSchema = z.object({
  nameAr: z.string().trim().min(1).optional(),
  nameEn: z.string().trim().min(1).optional(),
  descriptionAr: z.string().optional(),
  descriptionEn: z.string().optional(),
  saleMode: z.enum(["buy", "pharmacy_only", "reference", "hidden"]).optional(),
  sort: z.number().int().optional(),
  visible: z.boolean().optional(),
});

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireAdmin(["owner", "editor"]);
    const { id } = await params;
    const [existing] = await db
      .select()
      .from(categories)
      .where(eq(categories.id, id))
      .limit(1);

    if (!existing) {
      return NextResponse.json({ error: "الفئة غير موجودة" }, { status: 404 });
    }

    const body = await req.json();
    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "بيانات غير صالحة" }, { status: 400 });
    }

    const data = parsed.data;
    await db
      .update(categories)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(categories.id, id));

    // When flipping category default sale_mode, update all inheriting products
    if (data.saleMode && data.saleMode !== existing.saleMode) {
      await db
        .update(products)
        .set({ saleMode: data.saleMode, updatedAt: new Date() })
        .where(
          and(
            eq(products.categoryId, id),
            eq(products.overridesCategoryMode, false)
          )
        );
    }

    await writeAuditLog({
      actorAdminId: admin.id,
      entity: "category",
      entityId: id,
      action: data.saleMode !== existing.saleMode ? "flip_sale_mode" : "update",
      before: existing,
      after: data,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json({ error: "خطأ في تحديث الفئة" }, { status: 500 });
  }
}
