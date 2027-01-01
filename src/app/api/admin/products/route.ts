import { NextResponse } from "next/server";
import { eq, asc, desc } from "drizzle-orm";
import { z } from "zod";
import { ulid } from "ulid";
import { db } from "@/db";
import { products, categories, productImages } from "@/db/schema";
import { requireAdmin, AuthError } from "@/lib/auth";
import { checkMarketingClaims, violationsSignature } from "@/lib/claims";
import { writeAuditLog } from "@/lib/audit";

const productSchema = z.object({
  nameAr: z.string().trim().min(1),
  nameEn: z.string().trim().min(1),
  slug: z.string().trim().min(2).regex(/^[a-z0-9-]+$/),
  categoryId: z.string().min(1),
  saleMode: z.enum(["buy", "pharmacy_only", "reference", "hidden"]),
  overridesCategoryMode: z.boolean().default(false),
  brandLine: z.string().default(""),
  price: z.number().int().min(0).default(0),
  compareAtPrice: z.number().int().min(0).nullable().optional(),
  cost: z.number().int().min(0).nullable().optional(),
  vatRate: z.number().min(0).max(1).default(0.14),
  stock: z.number().int().min(0).default(0),
  lowStockThreshold: z.number().int().min(0).default(10),
  sku: z.string().trim().min(1),
  shortAr: z.string().default(""),
  shortEn: z.string().default(""),
  descriptionAr: z.string().default(""),
  descriptionEn: z.string().default(""),
  ingredientsAr: z.string().default(""),
  ingredientsEn: z.string().default(""),
  usageAr: z.string().default(""),
  usageEn: z.string().default(""),
  edaNotificationNo: z.string().default(""),
  nfsaRegNo: z.string().default(""),
  gmpRef: z.string().default(""),
  dosageForm: z.string().default(""),
  strength: z.string().default(""),
  manufacturer: z.string().default(""),
  schedule: z.string().default(""),
  featured: z.boolean().default(false),
  isNew: z.boolean().default(false),
  bestseller: z.boolean().default(false),
  isPromotional: z.boolean().default(false),
  promoApprovalId: z.string().nullable().optional(),
  seoTitleAr: z.string().default(""),
  seoTitleEn: z.string().default(""),
  seoDescAr: z.string().default(""),
  seoDescEn: z.string().default(""),
  status: z.enum(["draft", "published", "archived"]).default("draft"),
  sort: z.number().int().default(0),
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

export async function GET() {
  try {
    await requireAdmin(["owner", "editor"]);
    const rows = await db
      .select({ p: products, c: categories })
      .from(products)
      .innerJoin(categories, eq(products.categoryId, categories.id))
      .orderBy(asc(products.sort), desc(products.createdAt));

    const imgs = await db
      .select()
      .from(productImages)
      .orderBy(asc(productImages.sort));

    const imgMap = new Map<string, typeof imgs>();
    for (const img of imgs) {
      const list = imgMap.get(img.productId) || [];
      list.push(img);
      imgMap.set(img.productId, list);
    }

    return NextResponse.json(
      rows.map(({ p, c }) => ({
        ...p,
        categoryNameAr: c.nameAr,
        categorySaleMode: c.saleMode,
        effectiveSaleMode: p.overridesCategoryMode ? p.saleMode : c.saleMode,
        images: imgMap.get(p.id) || [],
      }))
    );
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const admin = await requireAdmin(["owner", "editor"]);
    const body = await req.json();
    const parsed = productSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "يرجى مراجعة حقول المنتج", issues: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { images, overrideClaimsSignature, ...data } = parsed.data;
    const isRef = data.saleMode === "reference";

    // Second guard: prescription medicines cannot carry marketing copy
    if (isRef) {
      data.descriptionAr = "";
      data.descriptionEn = "";
      data.seoDescAr = "";
      data.seoDescEn = "";
      data.price = 0;
      data.compareAtPrice = null;
      data.stock = 0;
    } else {
      const violations = checkMarketingClaims({
        nameAr: data.nameAr,
        nameEn: data.nameEn,
        shortAr: data.shortAr,
        shortEn: data.shortEn,
        descriptionAr: data.descriptionAr,
        descriptionEn: data.descriptionEn,
        usageAr: data.usageAr,
        usageEn: data.usageEn,
        seoDescAr: data.seoDescAr,
        seoDescEn: data.seoDescEn,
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
          entityId: data.slug,
          action: "override",
          after: { violations, signature: sig },
        });
      }
    }

    const id = ulid();
    await db.insert(products).values({
      id,
      ...data,
      promoApprovalId: data.promoApprovalId || null,
      compareAtPrice: data.compareAtPrice ?? null,
      cost: data.cost ?? null,
      publishedAt: data.status === "published" ? new Date() : null,
    });

    if (images && images.length > 0) {
      await db.insert(productImages).values(
        images.map((img, i) => ({
          id: ulid(),
          productId: id,
          fileId: img.fileId,
          altAr: img.altAr || data.nameAr,
          altEn: img.altEn || data.nameEn,
          sort: i,
        }))
      );
    }

    await writeAuditLog({
      actorAdminId: admin.id,
      entity: "product",
      entityId: id,
      action: "create",
      after: data,
    });

    return NextResponse.json({ id }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    console.error("POST /api/admin/products error:", err);
    return NextResponse.json({ error: "تعذر حفظ المنتج" }, { status: 500 });
  }
}
