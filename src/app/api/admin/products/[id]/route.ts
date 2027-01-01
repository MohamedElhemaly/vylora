import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { ulid } from "ulid";
import { db } from "@/db";
import { products, productImages } from "@/db/schema";
import { requireAdmin, AuthError } from "@/lib/auth";
import { checkMarketingClaims, violationsSignature } from "@/lib/claims";
import { writeAuditLog } from "@/lib/audit";

const patchSchema = z.object({
  nameAr: z.string().trim().min(1).optional(),
  nameEn: z.string().trim().min(1).optional(),
  slug: z.string().trim().min(2).regex(/^[a-z0-9-]+$/).optional(),
  categoryId: z.string().min(1).optional(),
  saleMode: z.enum(["buy", "pharmacy_only", "reference", "hidden"]).optional(),
  overridesCategoryMode: z.boolean().optional(),
  brandLine: z.string().optional(),
  price: z.number().int().min(0).optional(),
  compareAtPrice: z.number().int().min(0).nullable().optional(),
  cost: z.number().int().min(0).nullable().optional(),
  vatRate: z.number().min(0).max(1).optional(),
  stock: z.number().int().min(0).optional(),
  lowStockThreshold: z.number().int().min(0).optional(),
  sku: z.string().trim().min(1).optional(),
  shortAr: z.string().optional(),
  shortEn: z.string().optional(),
  descriptionAr: z.string().optional(),
  descriptionEn: z.string().optional(),
  ingredientsAr: z.string().optional(),
  ingredientsEn: z.string().optional(),
  usageAr: z.string().optional(),
  usageEn: z.string().optional(),
  edaNotificationNo: z.string().optional(),
  nfsaRegNo: z.string().optional(),
  gmpRef: z.string().optional(),
  dosageForm: z.string().optional(),
  strength: z.string().optional(),
  manufacturer: z.string().optional(),
  schedule: z.string().optional(),
  featured: z.boolean().optional(),
  isNew: z.boolean().optional(),
  bestseller: z.boolean().optional(),
  isPromotional: z.boolean().optional(),
  promoApprovalId: z.string().nullable().optional(),
  seoTitleAr: z.string().optional(),
  seoTitleEn: z.string().optional(),
  seoDescAr: z.string().optional(),
  seoDescEn: z.string().optional(),
  status: z.enum(["draft", "published", "archived"]).optional(),
  sort: z.number().int().optional(),
  images: z
    .array(
      z.object({
        fileId: z.string(),
        altAr: z.string().default(""),
        altEn: z.string().default(""),
      })
    )
    .max(8)
    .optional(),
  overrideClaimsSignature: z.string().optional(),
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
      .from(products)
      .where(eq(products.id, id))
      .limit(1);

    if (!existing) {
      return NextResponse.json({ error: "المنتج غير موجود" }, { status: 404 });
    }

    const body = await req.json();
    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "بيانات غير صالحة", issues: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { images, overrideClaimsSignature, ...data } = parsed.data;
    const targetMode = data.saleMode ?? existing.saleMode;

    if (targetMode === "reference") {
      // Marketing copy cannot be edited on reference prescription products
      data.descriptionAr = "";
      data.descriptionEn = "";
      data.seoDescAr = "";
      data.seoDescEn = "";
      data.price = 0;
      data.compareAtPrice = null;
      data.stock = 0;
    } else {
      const violations = checkMarketingClaims({
        nameAr: data.nameAr ?? existing.nameAr,
        nameEn: data.nameEn ?? existing.nameEn,
        shortAr: data.shortAr ?? existing.shortAr,
        shortEn: data.shortEn ?? existing.shortEn,
        descriptionAr: data.descriptionAr ?? existing.descriptionAr,
        descriptionEn: data.descriptionEn ?? existing.descriptionEn,
        usageAr: data.usageAr ?? existing.usageAr,
        usageEn: data.usageEn ?? existing.usageEn,
        seoDescAr: data.seoDescAr ?? existing.seoDescAr,
        seoDescEn: data.seoDescEn ?? existing.seoDescEn,
      });

      if (violations.length > 0) {
        const sig = violationsSignature(violations);
        const canOverride =
          overrideClaimsSignature === sig && admin.role === "owner";
        if (!canOverride) {
          return NextResponse.json(
            {
              error:
                "تم رصد مصطلحات دعائية علاجية محظورة في النص. يرجى إعادة الصياغة.",
              code: "CLAIMS_VIOLATION",
              violations,
              signature: sig,
              requiresOwner: overrideClaimsSignature === sig,
            },
            { status: 422 }
          );
        }
        await writeAuditLog({
          actorAdminId: admin.id,
          entity: "product_claims_override",
          entityId: id,
          action: "override",
          after: { violations, signature: sig },
        });
      }
    }

    await db
      .update(products)
      .set({
        ...data,
        publishedAt:
          data.status === "published" && !existing.publishedAt
            ? new Date()
            : existing.publishedAt,
        updatedAt: new Date(),
      })
      .where(eq(products.id, id));

    if (images) {
      await db.delete(productImages).where(eq(productImages.productId, id));
      if (images.length > 0) {
        await db.insert(productImages).values(
          images.map((img, i) => ({
            id: ulid(),
            productId: id,
            fileId: img.fileId,
            altAr: img.altAr || data.nameAr || existing.nameAr,
            altEn: img.altEn || data.nameEn || existing.nameEn,
            sort: i,
          }))
        );
      }
    }

    await writeAuditLog({
      actorAdminId: admin.id,
      entity: "product",
      entityId: id,
      action: "update",
      before: existing,
      after: data,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json({ error: "تعذر تحديث المنتج" }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireAdmin(["owner"]);
    const { id } = await params;
    await db.delete(products).where(eq(products.id, id));
    await writeAuditLog({
      actorAdminId: admin.id,
      entity: "product",
      entityId: id,
      action: "delete",
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json({ error: "تعذر الحذف" }, { status: 500 });
  }
}
