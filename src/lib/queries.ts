import { asc, desc, eq, and, inArray } from "drizzle-orm";
import { db } from "@/db";
import {
  settings,
  contentBlocks,
  categories,
  products,
  productImages,
  cartItems,
  banners,
  promoApprovals,
  teamMembers,
  posts,
  pharmacies,
  productPharmacies,
  type SaleMode,
} from "@/db/schema";
import { resolveEffectiveSaleMode } from "./guards";
import {
  DEFAULT_FREE_SHIPPING_THRESHOLD,
  type Locale,
} from "./constants";
import { computeVatFromGross } from "./format";

export interface SiteSettings {
  companyNameAr: string;
  companyNameEn: string;
  addressAr: string;
  addressEn: string;
  phone: string;
  phoneHoursAr: string;
  phoneHoursEn: string;
  email: string;
  whatsapp: string;
  safetyEmail: string;
  taxRegNo: string;
  commercialRegNo: string;
  announcement1Ar: string;
  announcement1En: string;
  announcement2Ar: string;
  announcement2En: string;
  announcement3Ar: string;
  announcement3En: string;
  freeShippingThreshold: number;
  shippingOverrides: Record<string, number>;
  codNoteAr: string;
  codNoteEn: string;
  legalPolicySlotAr: string;
  legalPolicySlotEn: string;
  stat1Value: string;
  stat1LabelAr: string;
  stat1LabelEn: string;
  stat2Value: string;
  stat2LabelAr: string;
  stat2LabelEn: string;
  stat3Value: string;
  stat3LabelAr: string;
  stat3LabelEn: string;
  stat4Value: string;
  stat4LabelAr: string;
  stat4LabelEn: string;
  socialInstagram: string;
  socialFacebook: string;
  socialLinkedIn: string;
  defaultSeoTitleAr: string;
  defaultSeoTitleEn: string;
  defaultSeoDescAr: string;
  defaultSeoDescEn: string;
}

export const DEFAULT_SETTINGS: SiteSettings = {
  companyNameAr: "شركة فيلورا فارما للأدوية ومستحضرات التجميل [تجريبي]",
  companyNameEn: "VYLORA PHARMA S.A.E. [SAMPLE]",
  addressAr: "التجمع الخامس، القاهرة الجديدة، مصر [تجريبي]",
  addressEn: "Fifth Settlement, New Cairo, Egypt [SAMPLE]",
  phone: "02-0000-0000 [تجريبي]",
  phoneHoursAr: "الأحد – الخميس، ٩ ص – ٥ م",
  phoneHoursEn: "Sun – Thu, 9 AM – 5 PM",
  email: "info@vylorapharma.eg",
  whatsapp: "+201000000000",
  safetyEmail: "pv@vylorapharma.eg",
  taxRegNo: "[000-000-000]",
  commercialRegNo: "[000-000-000]",
  announcement1Ar: "الدفع عند الاستلام في كل محافظات مصر",
  announcement1En: "Cash on delivery across all Egyptian governorates",
  announcement2Ar: "شحن مجاني فوق ٧٥٠ ج.م",
  announcement2En: "Free shipping over EGP 750",
  announcement3Ar: "إرجاع خلال ١٤ يومًا",
  announcement3En: "14-day returns",
  freeShippingThreshold: DEFAULT_FREE_SHIPPING_THRESHOLD,
  shippingOverrides: {},
  codNoteAr:
    "الطريقة الوحيدة المتاحة حاليًا. تدفع نقدًا للمندوب عند التسليم، وتستلم فاتورة ضريبية تحمل رقم التسجيل. لا بطاقات ولا محافظ إلكترونية.",
  codNoteEn:
    "Currently the only available payment method. Pay cash to the courier upon delivery and receive a tax invoice with our registration number.",
  legalPolicySlotAr: "[CLIENT INPUT: النص القانوني النهائي]",
  legalPolicySlotEn: "[CLIENT INPUT: Final legal wording]",
  stat1Value: "24",
  stat1LabelAr: "منتجًا في ٣ فئات",
  stat1LabelEn: "Products across 3 categories",
  stat2Value: "680",
  stat2LabelAr: "صيدلية شريكة",
  stat2LabelEn: "Partner pharmacies",
  stat3Value: "21",
  stat3LabelAr: "محافظة نصل إليها",
  stat3LabelEn: "Governorates reached",
  stat4Value: "14",
  stat4LabelAr: "يومًا حق الإرجاع",
  stat4LabelEn: "Day return right",
  socialInstagram: "",
  socialFacebook: "",
  socialLinkedIn: "",
  defaultSeoTitleAr: "VYLORA PHARMA | علمٌ دقيق. توازنٌ يومي. تحوّلٌ تراه.",
  defaultSeoTitleEn: "VYLORA PHARMA | Science. Balance. Transformation.",
  defaultSeoDescAr:
    "مستحضرات تجميل ومكمّلات غذائية بمعايير صيدلانية في مصر. الدفع عند الاستلام في كل المحافظات.",
  defaultSeoDescEn:
    "Pharmaceutical-grade skincare and food supplements made in Egypt. Cash on delivery nationwide.",
};

export async function getSiteSettings(): Promise<SiteSettings> {
  const rows = await db.select().from(settings);
  const result = { ...DEFAULT_SETTINGS } as Record<string, unknown>;
  for (const row of rows) {
    try {
      result[row.key] = JSON.parse(row.valueJson);
    } catch {
      // ignore malformed JSON
    }
  }
  return result as unknown as SiteSettings;
}

export async function getContentMap(
  page?: string
): Promise<Record<string, { ar: string; en: string; hasEnGap: boolean }>> {
  const rows = page
    ? await db.select().from(contentBlocks).where(eq(contentBlocks.page, page))
    : await db.select().from(contentBlocks);

  const map: Record<string, { ar: string; en: string; hasEnGap: boolean }> = {};
  for (const row of rows) {
    const enVal = row.valueEn && row.valueEn.trim() ? row.valueEn : row.valueAr;
    map[row.key] = {
      ar: row.valueAr,
      en: enVal,
      hasEnGap: !row.valueEn || !row.valueEn.trim(),
    };
  }
  return map;
}

export function pickBlock(
  map: Record<string, { ar: string; en: string }>,
  key: string,
  locale: Locale,
  fallback: string = ""
): string {
  const entry = map[key];
  if (!entry) return fallback;
  const val = locale === "en" ? entry.en || entry.ar : entry.ar;
  return val || fallback;
}

export async function getVisibleCategories() {
  return db
    .select()
    .from(categories)
    .where(eq(categories.visible, true))
    .orderBy(asc(categories.sort), asc(categories.nameAr));
}

export async function getAllCategories() {
  return db
    .select()
    .from(categories)
    .orderBy(asc(categories.sort), asc(categories.nameAr));
}

export interface ProductWithMeta {
  id: string;
  slug: string;
  nameAr: string;
  nameEn: string;
  categoryId: string;
  categorySlug: string;
  categoryNameAr: string;
  categoryNameEn: string;
  categoryKickerEn: string;
  categorySaleMode: SaleMode;
  saleMode: SaleMode;
  effectiveSaleMode: SaleMode;
  overridesCategoryMode: boolean;
  brandLine: string;
  price: number;
  compareAtPrice: number | null;
  vatRate: number;
  stock: number;
  lowStockThreshold: number;
  sku: string;
  shortAr: string;
  shortEn: string;
  descriptionAr: string;
  descriptionEn: string;
  ingredientsAr: string;
  ingredientsEn: string;
  usageAr: string;
  usageEn: string;
  edaNotificationNo: string;
  nfsaRegNo: string;
  gmpRef: string;
  dosageForm: string;
  strength: string;
  manufacturer: string;
  schedule: string;
  featured: boolean;
  isNew: boolean;
  bestseller: boolean;
  isPromotional: boolean;
  promoApprovalId: string | null;
  seoTitleAr: string;
  seoTitleEn: string;
  seoDescAr: string;
  seoDescEn: string;
  status: string;
  sort: number;
  images: { id: string; fileId: string; altAr: string; altEn: string; sort: number }[];
}

async function attachProductImages<T extends { id: string }>(
  list: T[]
): Promise<(T & { images: { id: string; fileId: string; altAr: string; altEn: string; sort: number }[] })[]> {
  if (list.length === 0) return [];
  const ids = list.map((p) => p.id);
  const imgs = await db
    .select({
      id: productImages.id,
      productId: productImages.productId,
      fileId: productImages.fileId,
      altAr: productImages.altAr,
      altEn: productImages.altEn,
      sort: productImages.sort,
    })
    .from(productImages)
    .where(inArray(productImages.productId, ids))
    .orderBy(asc(productImages.sort));

  const map = new Map<string, typeof imgs>();
  for (const img of imgs) {
    const arr = map.get(img.productId) || [];
    arr.push(img);
    map.set(img.productId, arr);
  }

  return list.map((item) => ({
    ...item,
    images: (map.get(item.id) || []).map((i) => ({
      id: i.id,
      fileId: i.fileId,
      altAr: i.altAr,
      altEn: i.altEn,
      sort: i.sort,
    })),
  }));
}

export async function getPublishedProducts(opts?: {
  categorySlug?: string;
  modes?: SaleMode[];
  featuredOnly?: boolean;
  limit?: number;
  search?: string;
}): Promise<ProductWithMeta[]> {
  const rows = await db
    .select({
      p: products,
      c: categories,
    })
    .from(products)
    .innerJoin(categories, eq(products.categoryId, categories.id))
    .where(eq(products.status, "published"))
    .orderBy(asc(products.sort), desc(products.createdAt));

  let mapped: Omit<ProductWithMeta, "images">[] = rows.map(({ p, c }) => {
    const effectiveSaleMode = resolveEffectiveSaleMode({
      saleMode: p.saleMode,
      overridesCategoryMode: p.overridesCategoryMode,
      categorySaleMode: c.saleMode,
    });
    return {
      id: p.id,
      slug: p.slug,
      nameAr: p.nameAr,
      nameEn: p.nameEn,
      categoryId: p.categoryId,
      categorySlug: c.slug,
      categoryNameAr: c.nameAr,
      categoryNameEn: c.nameEn,
      categoryKickerEn: c.kickerEn,
      categorySaleMode: c.saleMode,
      saleMode: p.saleMode,
      effectiveSaleMode,
      overridesCategoryMode: p.overridesCategoryMode,
      brandLine: p.brandLine,
      // Never expose price on non-buy products
      price: effectiveSaleMode === "buy" ? p.price : 0,
      compareAtPrice: effectiveSaleMode === "buy" ? p.compareAtPrice : null,
      vatRate: p.vatRate,
      stock: effectiveSaleMode === "buy" ? p.stock : 0,
      lowStockThreshold: p.lowStockThreshold,
      sku: p.sku,
      shortAr: p.shortAr,
      shortEn: p.shortEn,
      descriptionAr: effectiveSaleMode === "reference" ? "" : p.descriptionAr,
      descriptionEn: effectiveSaleMode === "reference" ? "" : p.descriptionEn,
      ingredientsAr: p.ingredientsAr,
      ingredientsEn: p.ingredientsEn,
      usageAr: p.usageAr,
      usageEn: p.usageEn,
      edaNotificationNo: p.edaNotificationNo,
      nfsaRegNo: p.nfsaRegNo,
      gmpRef: p.gmpRef,
      dosageForm: p.dosageForm,
      strength: p.strength,
      manufacturer: p.manufacturer,
      schedule: p.schedule,
      featured: p.featured,
      isNew: p.isNew,
      bestseller: p.bestseller,
      isPromotional: p.isPromotional,
      promoApprovalId: p.promoApprovalId,
      seoTitleAr: p.seoTitleAr,
      seoTitleEn: p.seoTitleEn,
      seoDescAr: effectiveSaleMode === "reference" ? "" : p.seoDescAr,
      seoDescEn: effectiveSaleMode === "reference" ? "" : p.seoDescEn,
      status: p.status,
      sort: p.sort,
    };
  });

  mapped = mapped.filter((p) => p.effectiveSaleMode !== "hidden");

  if (opts?.categorySlug) {
    mapped = mapped.filter((p) => p.categorySlug === opts.categorySlug);
  }
  if (opts?.modes && opts.modes.length > 0) {
    mapped = mapped.filter((p) => opts.modes!.includes(p.effectiveSaleMode));
  }
  if (opts?.featuredOnly) {
    mapped = mapped.filter((p) => p.featured);
  }
  if (opts?.search && opts.search.trim()) {
    const q = opts.search.trim().toLowerCase();
    mapped = mapped.filter(
      (p) =>
        p.nameAr.toLowerCase().includes(q) ||
        p.nameEn.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.shortAr.toLowerCase().includes(q) ||
        p.shortEn.toLowerCase().includes(q)
    );
  }
  if (opts?.limit) {
    mapped = mapped.slice(0, opts.limit);
  }

  return attachProductImages(mapped);
}

export async function getProductBySlug(
  slug: string
): Promise<ProductWithMeta | null> {
  const rows = await db
    .select({ p: products, c: categories })
    .from(products)
    .innerJoin(categories, eq(products.categoryId, categories.id))
    .where(and(eq(products.slug, slug), eq(products.status, "published")))
    .limit(1);

  if (rows.length === 0) return null;
  const { p, c } = rows[0];
  const effectiveSaleMode = resolveEffectiveSaleMode({
    saleMode: p.saleMode,
    overridesCategoryMode: p.overridesCategoryMode,
    categorySaleMode: c.saleMode,
  });
  if (effectiveSaleMode === "hidden") return null;

  const [withImg] = await attachProductImages([
    {
      id: p.id,
      slug: p.slug,
      nameAr: p.nameAr,
      nameEn: p.nameEn,
      categoryId: p.categoryId,
      categorySlug: c.slug,
      categoryNameAr: c.nameAr,
      categoryNameEn: c.nameEn,
      categoryKickerEn: c.kickerEn,
      categorySaleMode: c.saleMode,
      saleMode: p.saleMode,
      effectiveSaleMode,
      overridesCategoryMode: p.overridesCategoryMode,
      brandLine: p.brandLine,
      price: effectiveSaleMode === "buy" ? p.price : 0,
      compareAtPrice: effectiveSaleMode === "buy" ? p.compareAtPrice : null,
      vatRate: p.vatRate,
      stock: effectiveSaleMode === "buy" ? p.stock : 0,
      lowStockThreshold: p.lowStockThreshold,
      sku: p.sku,
      shortAr: p.shortAr,
      shortEn: p.shortEn,
      descriptionAr: effectiveSaleMode === "reference" ? "" : p.descriptionAr,
      descriptionEn: effectiveSaleMode === "reference" ? "" : p.descriptionEn,
      ingredientsAr: p.ingredientsAr,
      ingredientsEn: p.ingredientsEn,
      usageAr: p.usageAr,
      usageEn: p.usageEn,
      edaNotificationNo: p.edaNotificationNo,
      nfsaRegNo: p.nfsaRegNo,
      gmpRef: p.gmpRef,
      dosageForm: p.dosageForm,
      strength: p.strength,
      manufacturer: p.manufacturer,
      schedule: p.schedule,
      featured: p.featured,
      isNew: p.isNew,
      bestseller: p.bestseller,
      isPromotional: p.isPromotional,
      promoApprovalId: p.promoApprovalId,
      seoTitleAr: p.seoTitleAr,
      seoTitleEn: p.seoTitleEn,
      seoDescAr: effectiveSaleMode === "reference" ? "" : p.seoDescAr,
      seoDescEn: effectiveSaleMode === "reference" ? "" : p.seoDescEn,
      status: p.status,
      sort: p.sort,
    },
  ]);

  return withImg;
}

export interface HydratedCartItem {
  id: string;
  productId: string;
  slug: string;
  nameAr: string;
  nameEn: string;
  shortAr: string;
  shortEn: string;
  sku: string;
  qty: number;
  unitPrice: number;
  vatRate: number;
  lineTotal: number;
  stock: number;
  imageFileId: string | null;
  categorySlug: string;
}

export interface HydratedCart {
  items: HydratedCartItem[];
  count: number;
  subtotal: number;
  vat: number;
  droppedItems: string[];
}

/**
 * Loads cart from DB, drops any items whose product is no longer buyable,
 * and recalculates all prices strictly from the database.
 */
export async function getHydratedCart(cartId: string | null): Promise<HydratedCart> {
  if (!cartId) {
    return { items: [], count: 0, subtotal: 0, vat: 0, droppedItems: [] };
  }

  const rows = await db
    .select({
      ci: cartItems,
      p: products,
      c: categories,
    })
    .from(cartItems)
    .innerJoin(products, eq(cartItems.productId, products.id))
    .innerJoin(categories, eq(products.categoryId, categories.id))
    .where(eq(cartItems.cartId, cartId));

  const validItems: HydratedCartItem[] = [];
  const droppedItems: string[] = [];

  for (const { ci, p, c } of rows) {
    const mode = resolveEffectiveSaleMode({
      saleMode: p.saleMode,
      overridesCategoryMode: p.overridesCategoryMode,
      categorySaleMode: c.saleMode,
    });
    if (mode !== "buy" || p.status !== "published") {
      await db.delete(cartItems).where(eq(cartItems.id, ci.id));
      droppedItems.push(p.nameAr);
      continue;
    }

    const firstImg = await db
      .select({ fileId: productImages.fileId })
      .from(productImages)
      .where(eq(productImages.productId, p.id))
      .orderBy(asc(productImages.sort))
      .limit(1);

    const lineTotal = p.price * ci.qty;
    validItems.push({
      id: ci.id,
      productId: p.id,
      slug: p.slug,
      nameAr: p.nameAr,
      nameEn: p.nameEn,
      shortAr: p.shortAr,
      shortEn: p.shortEn,
      sku: p.sku,
      qty: ci.qty,
      unitPrice: p.price,
      vatRate: p.vatRate,
      lineTotal,
      stock: p.stock,
      imageFileId: firstImg[0]?.fileId ?? null,
      categorySlug: c.slug,
    });
  }

  const subtotal = validItems.reduce((sum, i) => sum + i.lineTotal, 0);
  const vat = validItems.reduce(
    (sum, i) => sum + computeVatFromGross(i.lineTotal, i.vatRate),
    0
  );
  const count = validItems.reduce((sum, i) => sum + i.qty, 0);

  return { items: validItems, count, subtotal, vat, droppedItems };
}

export async function getActiveBanner(placement: string) {
  const rows = await db
    .select()
    .from(banners)
    .where(and(eq(banners.placement, placement), eq(banners.active, true)))
    .limit(1);
  if (rows.length === 0) return null;
  const banner = rows[0];
  let approval = null;
  if (banner.promoApprovalId) {
    const [app] = await db
      .select()
      .from(promoApprovals)
      .where(eq(promoApprovals.id, banner.promoApprovalId))
      .limit(1);
    approval = app ?? null;
  }
  return { banner, approval };
}

export async function getApprovalById(id: string) {
  const [row] = await db
    .select()
    .from(promoApprovals)
    .where(eq(promoApprovals.id, id))
    .limit(1);
  return row ?? null;
}

export async function getApprovalForPage(pageKey: string) {
  const rows = await db.select().from(promoApprovals);
  for (const row of rows) {
    try {
      const list = JSON.parse(row.pages) as string[];
      if (Array.isArray(list) && list.includes(pageKey)) {
        return row;
      }
    } catch {
      // ignore
    }
  }
  return null;
}

export async function getAdvisoryTeam() {
  return db
    .select()
    .from(teamMembers)
    .where(and(eq(teamMembers.visible, true), eq(teamMembers.advisory, true)))
    .orderBy(asc(teamMembers.sort));
}

export async function getAllVisibleTeam() {
  return db
    .select()
    .from(teamMembers)
    .where(eq(teamMembers.visible, true))
    .orderBy(asc(teamMembers.sort));
}

export async function getPublishedPosts(limit?: number) {
  const q = db
    .select()
    .from(posts)
    .where(eq(posts.status, "published"))
    .orderBy(desc(posts.publishedAt), desc(posts.createdAt));
  return limit ? q.limit(limit) : q;
}

export async function getPharmaciesForProduct(productId: string) {
  const joined = await db
    .select({
      pharmacy: pharmacies,
      availability: productPharmacies.availability,
    })
    .from(productPharmacies)
    .innerJoin(pharmacies, eq(productPharmacies.pharmacyId, pharmacies.id))
    .where(
      and(
        eq(productPharmacies.productId, productId),
        eq(pharmacies.active, true)
      )
    )
    .orderBy(asc(pharmacies.governorate), asc(pharmacies.name));

  if (joined.length > 0) return joined;

  // Fallback to showing active partner pharmacies marked as on_request
  const all = await db
    .select()
    .from(pharmacies)
    .where(eq(pharmacies.active, true))
    .orderBy(asc(pharmacies.governorate), asc(pharmacies.name))
    .limit(12);
  return all.map((pharmacy) => ({ pharmacy, availability: "on_request" }));
}

export async function getAllActivePharmacies() {
  return db
    .select()
    .from(pharmacies)
    .where(eq(pharmacies.active, true))
    .orderBy(asc(pharmacies.governorate), asc(pharmacies.name));
}
