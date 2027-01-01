import { redirect } from "next/navigation";
import { eq, asc, desc } from "drizzle-orm";
import { AdminShell } from "@/components/admin/AdminShell";
import { ProductsAdminClient } from "@/components/admin/ProductsAdminClient";
import { getCurrentAdmin } from "@/lib/auth";
import { db } from "@/db";
import { products, categories, productImages } from "@/db/schema";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/admin/login");

  const [rows, cats, imgs] = await Promise.all([
    db
      .select({ p: products, c: categories })
      .from(products)
      .innerJoin(categories, eq(products.categoryId, categories.id))
      .orderBy(asc(products.sort), desc(products.createdAt)),
    db.select().from(categories).orderBy(asc(categories.sort)),
    db.select().from(productImages).orderBy(asc(productImages.sort)),
  ]);

  const imgMap = new Map<string, { fileId: string; altAr: string; altEn: string }[]>();
  for (const img of imgs) {
    const arr = imgMap.get(img.productId) || [];
    arr.push({ fileId: img.fileId, altAr: img.altAr, altEn: img.altEn });
    imgMap.set(img.productId, arr);
  }

  const initialProducts = rows.map(({ p, c }) => ({
    ...p,
    categoryNameAr: c.nameAr,
    effectiveSaleMode: p.overridesCategoryMode ? p.saleMode : c.saleMode,
    images: imgMap.get(p.id) || [],
  }));

  return (
    <AdminShell admin={admin}>
      <ProductsAdminClient
        initialProducts={initialProducts}
        categories={cats}
        adminRole={admin.role}
      />
    </AdminShell>
  );
}
