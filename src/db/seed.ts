import fs from "node:fs";
import path from "node:path";
if (typeof process.loadEnvFile === "function" && fs.existsSync(".env.local")) {
  process.loadEnvFile(".env.local");
}
import sharp from "sharp";
import { eq } from "drizzle-orm";
import { ulid } from "ulid";
import { db } from "./index";
import {
  admins,
  settings,
  categories,
  products,
  productImages,
  files,
  contentBlocks,
  teamMembers,
  posts,
  promoApprovals,
  banners,
  pharmacies,
  productPharmacies,
  orders,
  orderItems,
  orderEvents,
  hcpAccounts,
  counters,
} from "./schema";
import { hashPassword } from "../lib/auth";
import {
  buildProductSvg,
  buildJournalSvg,
  buildLabSvg,
  renderSvgToWebp,
  type BottleStyle,
} from "../lib/artwork";
import { DEFAULT_SETTINGS } from "../lib/queries";
import { computeVatFromGross } from "../lib/format";

async function insertWebpFile(
  id: string,
  filename: string,
  svg: string
): Promise<string> {
  const existing = await db
    .select({ id: files.id })
    .from(files)
    .where(eq(files.id, id))
    .limit(1);
  if (existing.length > 0) return id;

  const { buffer, width, height } = await renderSvgToWebp(svg);
  await db.insert(files).values({
    id,
    filename,
    mime: "image/webp",
    bytes: buffer.byteLength,
    width,
    height,
    data: buffer,
  });
  return id;
}

async function copyBrandLogo() {
  const srcLogo = path.join(process.cwd(), "vylora.jpeg");
  const outDir = path.join(process.cwd(), "public", "brand");
  if (!fs.existsSync(srcLogo)) return;
  fs.mkdirSync(outDir, { recursive: true });
  const outFile = path.join(outDir, "vylora-logo.webp");
  await sharp(srcLogo)
    .resize({ width: 800, withoutEnlargement: true })
    .webp({ quality: 86 })
    .toFile(outFile);
}

async function main() {
  const dbUrl = process.env.DATABASE_URL?.trim() || "";
  if (dbUrl.startsWith("libsql://") && !process.env.DATABASE_AUTH_TOKEN?.trim()) {
    throw new Error(
      "DATABASE_URL is a remote Turso URL (libsql://...) but DATABASE_AUTH_TOKEN is missing. Add DATABASE_AUTH_TOKEN to .env.local or your shell before running db:seed."
    );
  }
  console.log("Seeding VYLORA PHARMA database...");

  await copyBrandLogo();

  // 1. Admin owner account
  const adminEmail = process.env.SEED_ADMIN_EMAIL || "admin@vylorapharma.eg";
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || "VyloraAdmin!2027";
  const existingAdmin = await db
    .select({ id: admins.id })
    .from(admins)
    .where(eq(admins.email, adminEmail))
    .limit(1);

  let ownerId = existingAdmin[0]?.id;
  if (!ownerId) {
    ownerId = ulid();
    const passwordHash = await hashPassword(adminPassword);
    await db.insert(admins).values({
      id: ownerId,
      email: adminEmail,
      passwordHash,
      name: "د. [مدير النظام — تجريبي]",
      role: "owner",
      active: true,
    });
    console.log(`Created owner admin: ${adminEmail}`);
  }

  // 2. Settings
  for (const [key, val] of Object.entries(DEFAULT_SETTINGS)) {
    await db
      .insert(settings)
      .values({ key, valueJson: JSON.stringify(val) })
      .onConflictDoNothing({ target: settings.key });
  }

  // 3. Counters
  await db
    .insert(counters)
    .values({ key: "order_code", value: 1043 })
    .onConflictDoNothing({ target: counters.key });
  await db
    .insert(counters)
    .values({ key: "adverse_event_code", value: 1000 })
    .onConflictDoNothing({ target: counters.key });

  // 4. Lab image
  const labFileId = await insertWebpFile(
    "file-lab-new-cairo",
    "lab-new-cairo.webp",
    buildLabSvg()
  );

  // 5. Categories (3 categories with modes from section 1)
  const catDefs = [
    {
      id: "cat-cosmetics",
      slug: "cosmetics",
      nameAr: "مستحضرات التجميل",
      nameEn: "Cosmetics",
      kickerEn: "BEAUTY",
      descriptionAr:
        "عناية بالبشرة والشعر، مُخطَرة في قاعدة بيانات هيئة الدواء قبل التداول.",
      descriptionEn:
        "Skincare and haircare, notified in the EDA database prior to market release.",
      saleMode: "buy" as const,
      sort: 1,
    },
    {
      id: "cat-supplements",
      slug: "supplements",
      nameAr: "المكمّلات الغذائية",
      nameEn: "Food Supplements",
      kickerEn: "SUPPLEMENTS",
      descriptionAr:
        "منتجات مسجّلة لدى NFSA، وبعض المنتجات متاحة داخل الصيدليات فقط.",
      descriptionEn:
        "Products registered with NFSA; select complementary items are available in pharmacies only.",
      saleMode: "buy" as const,
      sort: 2,
    },
    {
      id: "cat-medicines",
      slug: "medicines",
      nameAr: "الأدوية",
      nameEn: "Medicines",
      kickerEn: "MEDICINES",
      descriptionAr:
        "كتالوج مرجعي للمتخصصين الصحيين. بدون أسعار وبدون بيع إلكتروني.",
      descriptionEn:
        "Reference catalogue for healthcare professionals only. No prices and no online sales.",
      saleMode: "reference" as const,
      sort: 3,
    },
  ];

  for (const cat of catDefs) {
    await db
      .insert(categories)
      .values(cat)
      .onConflictDoNothing({ target: categories.id });
  }

  // 6. Promo approval record + campaign banner
  const approvalId = "approval-winter-2027";
  await db
    .insert(promoApprovals)
    .values({
      id: approvalId,
      number: "EDA-PROMO-2027-0142 [SAMPLE]",
      issuer: "هيئة الدواء المصرية [تجريبي]",
      validFrom: "2026-11-01",
      validUntil: "2027-12-31",
      qrTarget: "/approval/approval-winter-2027",
      pages: JSON.stringify(["home", "campaign"]),
      note: "سجل موافقة تجريبي لعرض روتين الشتاء للعناية بالبشرة الجافة.",
    })
    .onConflictDoNothing({ target: promoApprovals.id });

  const campaignImgId = await insertWebpFile(
    "file-campaign-winter",
    "winter-routine.webp",
    buildProductSvg("jar", "WINTER DUO", "SERUM + NIGHT CREAM", 0)
  );

  await db
    .insert(banners)
    .values({
      id: "banner-home-campaign",
      placement: "home_campaign",
      eyebrowAr: "حملة الموسم",
      eyebrowEn: "Seasonal Campaign",
      titleAr: "روتين الشتاء:\nترطيب أعمق، خطوتان أقل.",
      titleEn: "Winter Routine:\nDeeper hydration, two steps less.",
      bodyAr:
        "مجموعة العناية بالبشرة الجافة، سيروم وكريم ليلي بسعر المجموعة. كلمات وصفية للعناية فقط، بلا أي ادّعاء علاجي.",
      bodyEn:
        "Dry skin care duo: daily hydrating serum and nourishing night cream together. Descriptive cosmetic care wording only.",
      ctaLabelAr: "اكتشف المجموعة",
      ctaLabelEn: "Explore the Duo",
      badgeAr: "خصم ١٥٪ لفترة محدودة",
      badgeEn: "15% off for a limited time",
      href: "/shop",
      imageId: campaignImgId,
      startsAt: "2026-11-01",
      endsAt: "2027-03-31",
      promoApprovalId: approvalId,
      active: true,
    })
    .onConflictDoNothing({ target: banners.id });

  // 7. Products (12 total: 6 buy, 3 pharmacy_only, 3 reference)
  const productDefs: {
    id: string;
    slug: string;
    nameAr: string;
    nameEn: string;
    categoryId: string;
    saleMode: "buy" | "pharmacy_only" | "reference";
    overridesCategoryMode: boolean;
    price: number;
    compareAtPrice: number | null;
    stock: number;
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
    sort: number;
    artStyle: BottleStyle;
    artTitle: string;
    artSub: string;
  }[] = [
    // --- 6 BUYABLE ---
    {
      id: "prod-hydrating-serum",
      slug: "daily-hydrating-serum",
      nameAr: "سيروم الترطيب اليومي",
      nameEn: "Daily Hydrating Serum",
      categoryId: "cat-cosmetics",
      saleMode: "buy",
      overridesCategoryMode: false,
      price: 480,
      compareAtPrice: 560,
      stock: 42,
      sku: "VYL-COS-001",
      shortAr: "٣٠ مل · للبشرة العادية والجافة",
      shortEn: "30 ml · Normal to dry skin",
      descriptionAr:
        "تركيبة خفيفة سريعة الامتصاص تمنح البشرة إحساسًا بالراحة والمرونة طوال اليوم. تساعد على حفظ الرطوبة الطبيعية وتترك ملمسًا ناعمًا دون لمعان دهني. خالٍ من العطور ومناسب للروتين الصباحي والمسائي.",
      descriptionEn:
        "A lightweight, fast-absorbing serum that leaves skin feeling comfortable and supple all day. Supports natural moisture retention with a soft, non-greasy finish. Fragrance-free for morning and evening routines.",
      ingredientsAr:
        "Aqua, Glycerin, Sodium Hyaluronate, Panthenol, Betaine, Niacinamide, Allantoin, Tocopherol, Phenoxyethanol, Ethylhexylglycerin.",
      ingredientsEn:
        "Aqua, Glycerin, Sodium Hyaluronate, Panthenol, Betaine, Niacinamide, Allantoin, Tocopherol, Phenoxyethanol, Ethylhexylglycerin.",
      usageAr:
        "ضع ٣ إلى ٤ قطرات على بشرة نظيفة ورطبة قليلًا صباحًا ومساءً، ثم وزّعها بلطف قبل الكريم المرطب.",
      usageEn:
        "Apply 3 to 4 drops onto clean, slightly damp skin morning and evening before your moisturizer.",
      edaNotificationNo: "EDA-COS-2026-11420 [SAMPLE]",
      nfsaRegNo: "",
      gmpRef: "GMP-EG-0412 [SAMPLE]",
      dosageForm: "",
      strength: "",
      manufacturer: "VYLORA PHARMA [SAMPLE]",
      schedule: "",
      featured: true,
      isNew: false,
      bestseller: true,
      sort: 1,
      artStyle: "serum",
      artTitle: "HYDRATING SERUM",
      artSub: "30 ML · FRAGRANCE FREE",
    },
    {
      id: "prod-night-cream",
      slug: "nourishing-night-cream",
      nameAr: "كريم ليلي مغذٍّ",
      nameEn: "Nourishing Night Cream",
      categoryId: "cat-cosmetics",
      saleMode: "buy",
      overridesCategoryMode: false,
      price: 650,
      compareAtPrice: null,
      stock: 28,
      sku: "VYL-COS-002",
      shortAr: "٥٠ مل · زبدة الشيا والجوجوبا",
      shortEn: "50 ml · Shea butter & jojoba",
      descriptionAr:
        "كريم ليلي غني الملمس يدعم راحة البشرة الجافة أثناء النوم، بتركيبة تجمع زبدة الشيا وزيت الجوجوبا ليبدو الوجه أكثر إشراقًا ونعومة عند الصباح.",
      descriptionEn:
        "A rich night cream formulated with shea butter and jojoba oil to leave dry skin feeling comforted, soft, and refreshed by morning.",
      ingredientsAr:
        "Aqua, Butyrospermum Parkii Butter, Simmondsia Chinensis Seed Oil, Cetearyl Alcohol, Glycerin, Squalane, Ceramide NP, Tocopherol.",
      ingredientsEn:
        "Aqua, Butyrospermum Parkii Butter, Simmondsia Chinensis Seed Oil, Cetearyl Alcohol, Glycerin, Squalane, Ceramide NP, Tocopherol.",
      usageAr:
        "تُوضع كمية مناسبة مساءً على بشرة نظيفة بعد السيروم وتُوزّع بحركات هادئة لأعلى.",
      usageEn:
        "Smooth an appropriate amount over clean skin each evening after serum.",
      edaNotificationNo: "EDA-COS-2026-11428 [SAMPLE]",
      nfsaRegNo: "",
      gmpRef: "GMP-EG-0412 [SAMPLE]",
      dosageForm: "",
      strength: "",
      manufacturer: "VYLORA PHARMA [SAMPLE]",
      schedule: "",
      featured: true,
      isNew: false,
      bestseller: false,
      sort: 2,
      artStyle: "jar",
      artTitle: "NIGHT CREAM",
      artSub: "50 ML · SHEA & JOJOBA",
    },
    {
      id: "prod-vit-d3",
      slug: "vitamin-d3-1000",
      nameAr: "فيتامين د٣ ١٠٠٠ وحدة",
      nameEn: "Vitamin D3 1000 IU",
      categoryId: "cat-supplements",
      saleMode: "buy",
      overridesCategoryMode: false,
      price: 220,
      compareAtPrice: null,
      stock: 64,
      sku: "VYL-SUP-001",
      shortAr: "٦٠ كبسولة · مكمّل غذائي مسجّل",
      shortEn: "60 capsules · Registered food supplement",
      descriptionAr:
        "مكمّل غذائي يحتوي على فيتامين د٣ (كوليكالسيفيرول) بتركيز ١٠٠٠ وحدة دولية، مسجّل لدى الهيئة القومية لسلامة الغذاء لدعم الاحتياج اليومي من الفيتامين.",
      descriptionEn:
        "Food supplement providing 1000 IU of Vitamin D3 (cholecalciferol), registered with NFSA to complement daily nutritional intake.",
      ingredientsAr: "Cholecalciferol (Vitamin D3) 1000 IU, Sunflower Oil, Softgel Capsule.",
      ingredientsEn: "Cholecalciferol (Vitamin D3) 1000 IU, Sunflower Oil, Softgel Capsule.",
      usageAr: "كبسولة واحدة يوميًا مع الوجبة الرئيسية أو حسب إرشادات أخصائي التغذية.",
      usageEn: "Take one capsule daily with a main meal or as advised by a nutritionist.",
      edaNotificationNo: "",
      nfsaRegNo: "NFSA-2026-8834 [SAMPLE]",
      gmpRef: "GMP-EG-0520 [SAMPLE]",
      dosageForm: "",
      strength: "1000 IU",
      manufacturer: "VYLORA PHARMA [SAMPLE]",
      schedule: "",
      featured: true,
      isNew: false,
      bestseller: true,
      sort: 3,
      artStyle: "capsule",
      artTitle: "VITAMIN D3",
      artSub: "1000 IU · 60 CAPS",
    },
    {
      id: "prod-gentle-cleanser",
      slug: "gentle-gel-cleanser",
      nameAr: "غسول جل لطيف للبشرة",
      nameEn: "Gentle Gel Cleanser",
      categoryId: "cat-cosmetics",
      saleMode: "buy",
      overridesCategoryMode: false,
      price: 340,
      compareAtPrice: 390,
      stock: 50,
      sku: "VYL-COS-003",
      shortAr: "٢٠٠ مل · ينظف بلطف دون جفاف",
      shortEn: "200 ml · Balanced daily cleanse",
      descriptionAr:
        "غسول يومي متوازن الحموضة يزيل الشوائب اليومية وبقايا المكياج الخفيفة مع الحفاظ على إحساس النعومة وتوازن البشرة.",
      descriptionEn:
        "A pH-balanced daily gel cleanser that lifts everyday impurities while keeping skin feeling soft and calm.",
      ingredientsAr: "Aqua, Coco-Glucoside, Glycerin, Panthenol, Chamomilla Recutita Extract, Citric Acid.",
      ingredientsEn: "Aqua, Coco-Glucoside, Glycerin, Panthenol, Chamomilla Recutita Extract, Citric Acid.",
      usageAr: "يُدلّك على بشرة مبللة ثم يُشطف جيدًا بماء فاتر صباحًا ومساءً.",
      usageEn: "Massage onto damp skin and rinse thoroughly with lukewarm water morning and evening.",
      edaNotificationNo: "EDA-COS-2026-11435 [SAMPLE]",
      nfsaRegNo: "",
      gmpRef: "GMP-EG-0412 [SAMPLE]",
      dosageForm: "",
      strength: "",
      manufacturer: "VYLORA PHARMA [SAMPLE]",
      schedule: "",
      featured: false,
      isNew: true,
      bestseller: false,
      sort: 5,
      artStyle: "cleanser",
      artTitle: "GEL CLEANSER",
      artSub: "200 ML · pH BALANCED",
    },
    {
      id: "prod-eye-contour",
      slug: "botanical-eye-contour",
      nameAr: "كريم محيط العين النباتي",
      nameEn: "Botanical Eye Contour Cream",
      categoryId: "cat-cosmetics",
      saleMode: "buy",
      overridesCategoryMode: false,
      price: 520,
      compareAtPrice: null,
      stock: 7, // low stock example for dashboard
      sku: "VYL-COS-004",
      shortAr: "١٥ مل · خالٍ من العطر",
      shortEn: "15 ml · Fragrance-free",
      descriptionAr:
        "قوام حريري خفيف يمنح منطقة محيط العين ترطيبًا لطيفًا ومظهرًا أكثر راحة وحيوية.",
      descriptionEn:
        "A silky, lightweight cream providing gentle hydration for a refreshed eye contour appearance.",
      ingredientsAr: "Aqua, Squalane, Glycerin, Caffeine, Panthenol, Tocopherol, Centella Asiatica Extract.",
      ingredientsEn: "Aqua, Squalane, Glycerin, Caffeine, Panthenol, Tocopherol, Centella Asiatica Extract.",
      usageAr: "تُربَّت كمية بحجم حبة أرز بلطف حول محيط العين صباحًا ومساءً.",
      usageEn: "Gently tap a rice-grain amount around the orbital bone morning and evening.",
      edaNotificationNo: "EDA-COS-2026-11441 [SAMPLE]",
      nfsaRegNo: "",
      gmpRef: "GMP-EG-0412 [SAMPLE]",
      dosageForm: "",
      strength: "",
      manufacturer: "VYLORA PHARMA [SAMPLE]",
      schedule: "",
      featured: false,
      isNew: true,
      bestseller: false,
      sort: 6,
      artStyle: "drops",
      artTitle: "EYE CONTOUR",
      artSub: "15 ML · BOTANICAL",
    },
    {
      id: "prod-magnesium-glycinate",
      slug: "magnesium-glycinate-300",
      nameAr: "ماغنيسيوم جليسينات ٣٠٠ مجم",
      nameEn: "Magnesium Glycinate 300 mg",
      categoryId: "cat-supplements",
      saleMode: "buy",
      overridesCategoryMode: false,
      price: 390,
      compareAtPrice: null,
      stock: 0, // out of stock example to test disabled button & 422 guard
      sku: "VYL-SUP-002",
      shortAr: "٦٠ كبسولة · مكمّل غذائي مسجّل",
      shortEn: "60 capsules · Registered food supplement",
      descriptionAr:
        "مكمّل غذائي بصيغة الماغنيسيوم جليسينات لطيف على المعدة، مسجّل لدى الهيئة القومية لسلامة الغذاء.",
      descriptionEn:
        "Gentle magnesium glycinate food supplement registered with NFSA to support daily dietary balance.",
      ingredientsAr: "Magnesium Bisglycinate (300 mg elemental equivalent), Vegetable Capsule.",
      ingredientsEn: "Magnesium Bisglycinate (300 mg elemental equivalent), Vegetable Capsule.",
      usageAr: "كبسولتان مساءً مع كوب ماء.",
      usageEn: "Two capsules in the evening with water.",
      edaNotificationNo: "",
      nfsaRegNo: "NFSA-2026-9012 [SAMPLE]",
      gmpRef: "GMP-EG-0520 [SAMPLE]",
      dosageForm: "",
      strength: "300 mg",
      manufacturer: "VYLORA PHARMA [SAMPLE]",
      schedule: "",
      featured: false,
      isNew: false,
      bestseller: false,
      sort: 7,
      artStyle: "capsule",
      artTitle: "MAGNESIUM",
      artSub: "300 MG · 60 CAPS",
    },

    // --- 3 PHARMACY ONLY (overridesCategoryMode = true on supplements category) ---
    {
      id: "prod-omega-3-plus",
      slug: "omega-3-plus",
      nameAr: "أوميجا ٣ بلس",
      nameEn: "Omega-3 Plus",
      categoryId: "cat-supplements",
      saleMode: "pharmacy_only",
      overridesCategoryMode: true,
      price: 0,
      compareAtPrice: null,
      stock: 0,
      sku: "VYL-SUP-101",
      shortAr: "٩٠ كبسولة · زيت سمك نقي",
      shortEn: "90 capsules · Purified fish oil",
      descriptionAr:
        "منتج مسجّل كمستحضر مكمّل لدى هيئة الدواء المصرية، يُتداول داخل الصيدليات المرخّصة فقط.",
      descriptionEn:
        "Registered complementary product with EDA; dispensed exclusively through licensed pharmacies.",
      ingredientsAr: "Purified Fish Oil (EPA / DHA), Natural Vitamin E (d-alpha-tocopherol).",
      ingredientsEn: "Purified Fish Oil (EPA / DHA), Natural Vitamin E (d-alpha-tocopherol).",
      usageAr: "وفق إرشادات الصيدلي أو الطبيب.",
      usageEn: "As directed by a pharmacist or physician.",
      edaNotificationNo: "EDA-COMP-2026-4410 [SAMPLE]",
      nfsaRegNo: "",
      gmpRef: "GMP-EG-0520 [SAMPLE]",
      dosageForm: "كبسولات جيلاتينية رخوة",
      strength: "1000 mg",
      manufacturer: "VYLORA PHARMA [SAMPLE]",
      schedule: "",
      featured: true,
      isNew: false,
      bestseller: false,
      sort: 4,
      artStyle: "capsule",
      artTitle: "OMEGA-3 PLUS",
      artSub: "90 CAPS · PHARMACY ONLY",
    },
    {
      id: "prod-iron-bisglycinate",
      slug: "iron-complex-folate",
      nameAr: "مركّب الحديد والفولات",
      nameEn: "Iron & Folate Complex",
      categoryId: "cat-supplements",
      saleMode: "pharmacy_only",
      overridesCategoryMode: true,
      price: 0,
      compareAtPrice: null,
      stock: 0,
      sku: "VYL-SUP-102",
      shortAr: "٣٠ كبسولة · متاح في الصيدليات فقط",
      shortEn: "30 capsules · Pharmacy only",
      descriptionAr:
        "مستحضر تكميلي مسجّل لدى هيئة الدواء المصرية ولا يُعرض للبيع الإلكتروني.",
      descriptionEn:
        "EDA-registered complementary product available solely inside pharmacies.",
      ingredientsAr: "Iron Bisglycinate, L-Methylfolate, Vitamin C, Vitamin B12.",
      ingredientsEn: "Iron Bisglycinate, L-Methylfolate, Vitamin C, Vitamin B12.",
      usageAr: "يُصرف بإشراف الصيدلي أو الطبيب.",
      usageEn: "Use under pharmacist or physician guidance.",
      edaNotificationNo: "EDA-COMP-2026-4482 [SAMPLE]",
      nfsaRegNo: "",
      gmpRef: "GMP-EG-0520 [SAMPLE]",
      dosageForm: "كبسولات",
      strength: "28 mg",
      manufacturer: "VYLORA PHARMA [SAMPLE]",
      schedule: "",
      featured: false,
      isNew: false,
      bestseller: false,
      sort: 8,
      artStyle: "capsule",
      artTitle: "IRON COMPLEX",
      artSub: "30 CAPS · PHARMACY ONLY",
    },
    {
      id: "prod-coq10-cardio",
      slug: "coq10-100mg",
      nameAr: "كو إنزيم Q10 ١٠٠ مجم",
      nameEn: "CoQ10 100 mg",
      categoryId: "cat-supplements",
      saleMode: "pharmacy_only",
      overridesCategoryMode: true,
      price: 0,
      compareAtPrice: null,
      stock: 0,
      sku: "VYL-SUP-103",
      shortAr: "٣٠ كبسولة · متاح في الصيدليات فقط",
      shortEn: "30 capsules · Pharmacy only",
      descriptionAr:
        "مستحضر مسجّل لدى هيئة الدواء المصرية ويُتداول حصريًا داخل المنشآت الصيدلانية.",
      descriptionEn:
        "EDA-registered complementary product distributed exclusively via licensed pharmacies.",
      ingredientsAr: "Ubiquinone (Coenzyme Q10) 100 mg.",
      ingredientsEn: "Ubiquinone (Coenzyme Q10) 100 mg.",
      usageAr: "يُراجع الصيدلي لتحديد الملاءمة.",
      usageEn: "Consult a pharmacist regarding suitability.",
      edaNotificationNo: "EDA-COMP-2026-4501 [SAMPLE]",
      nfsaRegNo: "",
      gmpRef: "GMP-EG-0520 [SAMPLE]",
      dosageForm: "كبسولات رخوة",
      strength: "100 mg",
      manufacturer: "VYLORA PHARMA [SAMPLE]",
      schedule: "",
      featured: false,
      isNew: false,
      bestseller: false,
      sort: 9,
      artStyle: "capsule",
      artTitle: "CO-Q10",
      artSub: "100 MG · PHARMACY ONLY",
    },

    // --- 3 PRESCRIPTION REFERENCE MEDICINES (no marketing copy, no price, gated) ---
    {
      id: "prod-rx-vylorstat",
      slug: "vylorstat-20",
      nameAr: "فيلورستات ٢٠ مجم [تجريبي]",
      nameEn: "Vylorstat 20 mg [SAMPLE]",
      categoryId: "cat-medicines",
      saleMode: "reference",
      overridesCategoryMode: false,
      price: 0,
      compareAtPrice: null,
      stock: 0,
      sku: "VYL-RX-201",
      shortAr: "أقراص مغلفة · مرجع للمتخصصين",
      shortEn: "Film-coated tablets · HCP reference",
      descriptionAr: "",
      descriptionEn: "",
      ingredientsAr: "",
      ingredientsEn: "",
      usageAr: "",
      usageEn: "",
      edaNotificationNo: "EDA-RX-90123/2026 [SAMPLE]",
      nfsaRegNo: "",
      gmpRef: "GMP-EG-0118 [SAMPLE]",
      dosageForm: "أقراص مغلفة (Film-coated Tablets)",
      strength: "20 mg",
      manufacturer: "VYLORA PHARMA [SAMPLE]",
      schedule: "يُصرف بوصفة طبية (Rx)",
      featured: false,
      isNew: false,
      bestseller: false,
      sort: 10,
      artStyle: "rx",
      artTitle: "VYLORSTAT 20 MG",
      artSub: "TABLETS · SAMPLE",
    },
    {
      id: "prod-rx-vylopril",
      slug: "vylopril-10",
      nameAr: "فيلوبريل ١٠ مجم [تجريبي]",
      nameEn: "Vylopril 10 mg [SAMPLE]",
      categoryId: "cat-medicines",
      saleMode: "reference",
      overridesCategoryMode: false,
      price: 0,
      compareAtPrice: null,
      stock: 0,
      sku: "VYL-RX-202",
      shortAr: "أقراص · مرجع للمتخصصين",
      shortEn: "Tablets · HCP reference",
      descriptionAr: "",
      descriptionEn: "",
      ingredientsAr: "",
      ingredientsEn: "",
      usageAr: "",
      usageEn: "",
      edaNotificationNo: "EDA-RX-90184/2026 [SAMPLE]",
      nfsaRegNo: "",
      gmpRef: "GMP-EG-0118 [SAMPLE]",
      dosageForm: "أقراص (Tablets)",
      strength: "10 mg",
      manufacturer: "VYLORA PHARMA [SAMPLE]",
      schedule: "يُصرف بوصفة طبية (Rx)",
      featured: false,
      isNew: false,
      bestseller: false,
      sort: 11,
      artStyle: "rx",
      artTitle: "VYLOPRIL 10 MG",
      artSub: "TABLETS · SAMPLE",
    },
    {
      id: "prod-rx-vylomox",
      slug: "vylomox-500",
      nameAr: "فيلوموكس ٥٠٠ مجم [تجريبي]",
      nameEn: "Vylomox 500 mg [SAMPLE]",
      categoryId: "cat-medicines",
      saleMode: "reference",
      overridesCategoryMode: false,
      price: 0,
      compareAtPrice: null,
      stock: 0,
      sku: "VYL-RX-203",
      shortAr: "كبسولات · مرجع للمتخصصين",
      shortEn: "Capsules · HCP reference",
      descriptionAr: "",
      descriptionEn: "",
      ingredientsAr: "",
      ingredientsEn: "",
      usageAr: "",
      usageEn: "",
      edaNotificationNo: "EDA-RX-90211/2026 [SAMPLE]",
      nfsaRegNo: "",
      gmpRef: "GMP-EG-0118 [SAMPLE]",
      dosageForm: "كبسولات صلبة (Hard Capsules)",
      strength: "500 mg",
      manufacturer: "VYLORA PHARMA [SAMPLE]",
      schedule: "يُصرف بوصفة طبية (Rx)",
      featured: false,
      isNew: false,
      bestseller: false,
      sort: 12,
      artStyle: "rx",
      artTitle: "VYLOMOX 500 MG",
      artSub: "CAPSULES · SAMPLE",
    },
  ];

  for (let i = 0; i < productDefs.length; i++) {
    const p = productDefs[i];
    const { artStyle, artTitle, artSub, ...dbProd } = p;
    await db
      .insert(products)
      .values({
        ...dbProd,
        status: "published",
        publishedAt: new Date("2026-10-01T10:00:00Z"),
        currency: "EGP",
        vatRate: 0.14,
        lowStockThreshold: 10,
      })
      .onConflictDoNothing({ target: products.id });

    // Generate 1 primary + 1 subtle alt view for product gallery
    const imgId = `file-${p.id}-1`;
    await insertWebpFile(
      imgId,
      `${p.slug}-1.webp`,
      buildProductSvg(artStyle, artTitle, artSub, i)
    );
    await db
      .insert(productImages)
      .values({
        id: `pimg-${p.id}-1`,
        productId: p.id,
        fileId: imgId,
        altAr: `${p.nameAr} — VYLORA PHARMA`,
        altEn: `${p.nameEn} — VYLORA PHARMA`,
        sort: 0,
      })
      .onConflictDoNothing({ target: productImages.id });

    if (p.saleMode !== "reference") {
      const imgId2 = `file-${p.id}-2`;
      await insertWebpFile(
        imgId2,
        `${p.slug}-2.webp`,
        buildProductSvg(artStyle, artTitle, "DETAIL VIEW", i + 1)
      );
      await db
        .insert(productImages)
        .values({
          id: `pimg-${p.id}-2`,
          productId: p.id,
          fileId: imgId2,
          altAr: `${p.nameAr} — صورة تفصيلية`,
          altEn: `${p.nameEn} — Detail view`,
          sort: 1,
        })
        .onConflictDoNothing({ target: productImages.id });
    }
  }

  // 8. Team members (6 total, 4 advisory)
  const teamDefs = [
    {
      id: "team-1",
      nameAr: "د. سلمى المنشاوي [تجريبي]",
      nameEn: "Dr. Salma El-Menshawy [SAMPLE]",
      roleAr: "المؤسسة والمدير العلمي",
      roleEn: "Founder & Scientific Director",
      credentialsAr: "دكتوراه في الصيدلانيات، خبرة ١٤ عامًا في تطوير التركيبات.",
      credentialsEn: "PhD in Pharmaceutics, 14 years in formulation development.",
      advisory: true,
      sort: 1,
    },
    {
      id: "team-2",
      nameAr: "د. طارق عبد الرحمن [تجريبي]",
      nameEn: "Dr. Tarek Abdelrahman [SAMPLE]",
      roleAr: "مستشار جودة التصنيع",
      roleEn: "GMP Quality Advisor",
      credentialsAr: "خبير معايير التصنيع الجيد وأنظمة التتبّع الدوائي.",
      credentialsEn: "Specialist in GMP compliance and pharmaceutical traceability.",
      advisory: true,
      sort: 2,
    },
    {
      id: "team-3",
      nameAr: "د. نادية الشريف [تجريبي]",
      nameEn: "Dr. Nadia El-Sherif [SAMPLE]",
      roleAr: "مستشارة الشؤون التنظيمية",
      roleEn: "Regulatory Affairs Advisor",
      credentialsAr: "تسجيل مستحضرات التجميل والمكمّلات لدى الجهات الرقابية.",
      credentialsEn: "Cosmetic notification and food supplement registration lead.",
      advisory: true,
      sort: 3,
    },
    {
      id: "team-4",
      nameAr: "د. كريم فؤاد [تجريبي]",
      nameEn: "Dr. Karim Fouad [SAMPLE]",
      roleAr: "مستشار التغذية الإكلينيكية",
      roleEn: "Clinical Nutrition Advisor",
      credentialsAr: "ماجستير تغذية إكلينيكية، مراجع علمي لخط المكمّلات.",
      credentialsEn: "MSc Clinical Nutrition, scientific reviewer for supplements.",
      advisory: true,
      sort: 4,
    },
    {
      id: "team-5",
      nameAr: "أ. مريم حسن [تجريبي]",
      nameEn: "Maryam Hassan [SAMPLE]",
      roleAr: "مديرة العمليات وسلسلة الإمداد",
      roleEn: "Operations & Supply Chain Lead",
      credentialsAr: "إدارة التوزيع لـ ٦٨٠ صيدلية في ٢١ محافظة.",
      credentialsEn: "Distribution operations across 680 partner pharmacies.",
      advisory: false,
      sort: 5,
    },
    {
      id: "team-6",
      nameAr: "د. عمر البدري [تجريبي]",
      nameEn: "Dr. Omar El-Badry [SAMPLE]",
      roleAr: "مسؤول اليقظة الدوائية",
      roleEn: "Pharmacovigilance Officer",
      credentialsAr: "متابعة بلاغات الجودة والآثار الجانبية وفق الإجراءات المعتمدة.",
      credentialsEn: "Leads quality complaints and adverse event monitoring.",
      advisory: false,
      sort: 6,
    },
  ];
  for (const t of teamDefs) {
    await db
      .insert(teamMembers)
      .values({ ...t, visible: true })
      .onConflictDoNothing({ target: teamMembers.id });
  }

  // 9. Journal posts (3)
  const postImg1 = await insertWebpFile(
    "file-post-1",
    "journal-moisturizer.webp",
    buildJournalSvg("botanical", "SKINCARE NOTES")
  );
  const postImg2 = await insertWebpFile(
    "file-post-2",
    "journal-vitamin-d.webp",
    buildJournalSvg("amber", "SUPPLEMENTS")
  );
  const postImg3 = await insertWebpFile(
    "file-post-3",
    "journal-lab-journey.webp",
    buildJournalSvg("lab", "FROM THE LAB")
  );

  const postDefs = [
    {
      id: "post-1",
      slug: "choose-moisturizer-dry-skin",
      titleAr: "كيف تختار مرطبًا لبشرة جافة؟",
      titleEn: "How to Choose a Moisturizer for Dry Skin",
      excerptAr:
        "قراءة سريعة لقائمة المكوّنات: متى تبحث عن المرطّبات المائية ومتى تحتاج إلى قاعدة غنية.",
      excerptEn:
        "A practical guide to reading ingredient lists and layering lightweight humectants with richer creams.",
      bodyAr:
        "البشرة الجافة تحتاج إلى خطوتين واضحتين: جذب الرطوبة أولًا باستخدام مكوّنات مثل الجليسرين وحمض الهيالورونيك، ثم حفظها بطبقة لطيفة من زبدة الشيا أو زيت الجوجوبا.\n\nننصح بقراءة قائمة المكوّنات بوضوح واختيار تركيبات خالية من العطور القوية للاستخدام اليومي.",
      bodyEn:
        "Dry skin benefits from two clear steps: attracting moisture with humectants like glycerin and hyaluronic acid, then sealing it in with shea butter or jojoba oil.\n\nAlways read ingredient lists carefully and opt for fragrance-free daily formulas.",
      coverId: postImg1,
      category: "skincare",
      categoryAr: "العناية بالبشرة",
      categoryEn: "SKINCARE",
      publishedAt: new Date("2026-11-15T10:00:00Z"),
      status: "published" as const,
    },
    {
      id: "post-2",
      slug: "when-vitamin-d-supplement",
      titleAr: "متى تحتاج مكمّل فيتامين د؟",
      titleEn: "When Might You Need a Vitamin D Supplement?",
      excerptAr:
        "نظرة متوازنة على العادات اليومية، التعرض للشمس، وأهمية التحليل قبل اختيار التركيز.",
      excerptEn:
        "A balanced look at sunlight exposure, daily habits, and consulting a specialist before choosing a dose.",
      bodyAr:
        "يعتمد الاحتياج اليومي من فيتامين د على عدة عوامل منها نمط الحياة وقلة التعرض المباشر للشمس. قبل البدء بأي مكمّل، يُفضّل إجراء تحليل ومناقشة النتيجة مع الطبيب أو الصيدلي.\n\nالمكمّلات الغذائية المسجّلة لدى NFSA تُكمّل الغذاء ولا تحل محل الاستشارة الطبية.",
      bodyEn:
        "Daily Vitamin D needs depend on lifestyle and sun exposure. Before adding any supplement, consider lab testing and speaking with your doctor or pharmacist.\n\nNFSA-registered food supplements complement your diet and do not replace medical advice.",
      coverId: postImg2,
      category: "supplements",
      categoryAr: "المكمّلات",
      categoryEn: "SUPPLEMENTS",
      publishedAt: new Date("2026-12-01T10:00:00Z"),
      status: "published" as const,
    },
    {
      id: "post-3",
      slug: "formula-to-shelf-journey",
      titleAr: "من الفكرة إلى الرف: رحلة التركيبة",
      titleEn: "From Concept to Shelf: A Formulation's Journey",
      excerptAr:
        "كيف تمر كل تركيبة باختبارات الثبات والتوثيق والإخطار الرقابي قبل وصولها إلى يدك.",
      excerptEn:
        "Inside our stability testing, batch documentation, and regulatory notification workflow.",
      bodyAr:
        "تبدأ كل تركيبة في مختبر التطوير بتحديد الوظيفة الدقيقة لكل مكوّن ونسبته الآمنة. بعد ذلك تخضع العينة لاختبارات الثبات والتوافق مع العبوة.\n\nلا تُطرح أي دفعة للتداول قبل استكمال الإخطار أو التسجيل لدى الجهة الرقابية المختصة وتوثيق رقم التشغيلة.",
      bodyEn:
        "Every formula begins in our development lab with clear documentation of each ingredient's role and concentration. Samples then undergo stability and packaging compatibility testing.\n\nNo batch enters the market until regulatory notification or registration is completed and batch traceability is recorded.",
      coverId: postImg3,
      category: "lab",
      categoryAr: "من المختبر",
      categoryEn: "FROM THE LAB",
      publishedAt: new Date("2026-12-18T10:00:00Z"),
      status: "published" as const,
    },
  ];
  for (const post of postDefs) {
    await db
      .insert(posts)
      .values(post)
      .onConflictDoNothing({ target: posts.id });
  }

  // 10. 24 Pharmacies across 8 governorates
  const pharmacySeed = [
    { gov: "cairo", area: "التجمع الخامس", name: "صيدلية النور [تجريبي]", addr: "شارع التسعين الشمالي، مبنى ١٢", ph: "02-2610-0001" },
    { gov: "cairo", area: "مدينة نصر", name: "صيدلية الشروق [تجريبي]", addr: "شارع عباس العقاد، رقم ٤٥", ph: "02-2270-0002" },
    { gov: "cairo", area: "المعادي", name: "صيدلية دجلة [تجريبي]", addr: "شارع ٩، بجوار المحطة", ph: "02-2358-0003" },
    { gov: "cairo", area: "مصر الجديدة", name: "صيدلية الميرغني [تجريبي]", addr: "شارع الميرغني، رقم ٨٨", ph: "02-2418-0004" },
    { gov: "giza", area: "الشيخ زايد", name: "صيدلية أركان [تجريبي]", addr: "المحور المركزي، وحدة ٤", ph: "02-3850-0005" },
    { gov: "giza", area: "الدقي", name: "صيدلية المساحة [تجريبي]", addr: "ميدان المساحة، رقم ١٧", ph: "02-3760-0006" },
    { gov: "giza", area: "المهندسين", name: "صيدلية جامعة الدول [تجريبي]", addr: "شارع جامعة الدول العربية", ph: "02-3302-0007" },
    { gov: "alexandria", area: "سموحة", name: "صيدلية فيكتور عمانويل [تجريبي]", addr: "سموحة، برج ٢", ph: "03-4200-0008" },
    { gov: "alexandria", area: "رشدي", name: "صيدلية رشدي الحديثة [تجريبي]", addr: "طريق الحرية، رقم ٤٢١", ph: "03-5420-0009" },
    { gov: "alexandria", area: "لوران", name: "صيدلية الكورنيش [تجريبي]", addr: "شارع إقبال، لوران", ph: "03-5820-0010" },
    { gov: "dakahlia", area: "المنصورة", name: "صيدلية المشاية [تجريبي]", addr: "شارع المشاية السفلية", ph: "050-221-0011" },
    { gov: "dakahlia", area: "طلخا", name: "صيدلية النيل [تجريبي]", addr: "ميدان المحطة، طلخا", ph: "050-252-0012" },
    { gov: "dakahlia", area: "ميت غمر", name: "صيدلية الحرية [تجريبي]", addr: "شارع بورسعيد، رقم ١٩", ph: "050-490-0013" },
    { gov: "sharqia", area: "الزقازيق", name: "صيدلية القومية [تجريبي]", addr: "منطقة القومية، شارع طلبة عويضة", ph: "055-230-0014" },
    { gov: "sharqia", area: "العاشر من رمضان", name: "صيدلية الأردنية [تجريبي]", addr: "الحي الثاني، مركز المدينة", ph: "055-436-0015" },
    { gov: "sharqia", area: "بلبيس", name: "صيدلية السلام [تجريبي]", addr: "شارع جمال عبد الناصر", ph: "055-285-0016" },
    { gov: "gharbia", area: "طنطا", name: "صيدلية البحر [تجريبي]", addr: "شارع البحر، تقاطع حسان", ph: "040-333-0017" },
    { gov: "gharbia", area: "المحلة الكبرى", name: "صيدلية الشون [تجريبي]", addr: "ميدان الشون، برج السلام", ph: "040-222-0018" },
    { gov: "gharbia", area: "كفر الزيات", name: "صيدلية الدلتا [تجريبي]", addr: "الشارع الرئيسي", ph: "040-254-0019" },
    { gov: "asyut", area: "حي شرق", name: "صيدلية الجمهورية [تجريبي]", addr: "شارع الجمهورية، أسيوط", ph: "088-234-0020" },
    { gov: "asyut", area: "وسط المدينة", name: "صيدلية الصعيد الحديثة [تجريبي]", addr: "شارع يسري راغب", ph: "088-232-0021" },
    { gov: "asyut", area: "جامعة أسيوط", name: "صيدلية الجامعة [تجريبي]", addr: "أمام بوابة كلية الطب", ph: "088-241-0022" },
    { gov: "luxor", area: "وسط الأقصر", name: "صيدلية الكرنك [تجريبي]", addr: "شارع التلفزيون، الأقصر", ph: "095-237-0023" },
    { gov: "luxor", area: "العوامية", name: "صيدلية طيبة [تجريبي]", addr: "طريق الكورنيش، العوامية", ph: "095-238-0024" },
  ];

  const pharmacyIds: string[] = [];
  for (let i = 0; i < pharmacySeed.length; i++) {
    const ph = pharmacySeed[i];
    const id = `pharm-${String(i + 1).padStart(2, "0")}`;
    pharmacyIds.push(id);
    await db
      .insert(pharmacies)
      .values({
        id,
        name: ph.name,
        nameEn: ph.name.replace("[تجريبي]", "[SAMPLE]"),
        governorate: ph.gov,
        area: ph.area,
        address: ph.addr,
        phone: ph.ph,
        hours: "9:00 AM - 11:00 PM",
        active: true,
      })
      .onConflictDoNothing({ target: pharmacies.id });
  }

  // Link pharmacy_only and reference products to sample pharmacies
  const nonBuyIds = [
    "prod-omega-3-plus",
    "prod-iron-bisglycinate",
    "prod-coq10-cardio",
    "prod-rx-vylorstat",
    "prod-rx-vylopril",
    "prod-rx-vylomox",
  ];
  for (const pid of nonBuyIds) {
    for (let i = 0; i < 12; i++) {
      await db
        .insert(productPharmacies)
        .values({
          productId: pid,
          pharmacyId: pharmacyIds[(i * 2) % pharmacyIds.length],
          availability: i % 3 === 0 ? "on_request" : "in_stock",
        })
        .onConflictDoNothing();
    }
  }

  // 11. Content blocks (editable from Admin)
  const blocks: {
    page: string;
    key: string;
    type: "text" | "richtext" | "image" | "number";
    valueAr: string;
    valueEn: string;
    sort: number;
  }[] = [
    {
      page: "home",
      key: "home.hero.eyebrow",
      type: "text",
      valueAr: "شركة أدوية مصرية · منذ ٢٠١٩",
      valueEn: "Egyptian Pharmaceutical Company · Est. 2019",
      sort: 1,
    },
    {
      page: "home",
      key: "home.hero.title1",
      type: "text",
      valueAr: "علمٌ دقيق.",
      valueEn: "Science, precisely.",
      sort: 2,
    },
    {
      page: "home",
      key: "home.hero.title2",
      type: "text",
      valueAr: "توازنٌ يومي.",
      valueEn: "Balance, daily.",
      sort: 3,
    },
    {
      page: "home",
      key: "home.hero.title3",
      type: "text",
      valueAr: "تحوّلٌ تراه.",
      valueEn: "Transformation, visible.",
      sort: 4,
    },
    {
      page: "home",
      key: "home.hero.lead",
      type: "richtext",
      valueAr:
        "نصنع مستحضرات تجميل ومكمّلات غذائية بمعايير صيدلانية في مصر، ونعرض الأدوية كمرجع موثّق للمتخصصين الصحيين، بلا أسعار وبلا سلة، لأن الأدوية لا تُباع عبر الإنترنت.",
      valueEn:
        "Pharmaceutical-grade skincare and food supplements made in Egypt. Our medicines are a reference catalogue for healthcare professionals only, no prices and no cart, because medicines are not sold online.",
      sort: 5,
    },
    {
      page: "home",
      key: "home.brandline.sub",
      type: "text",
      valueAr:
        "ثلاث كلمات تحكم كل قرار: الدقة في التركيب، التوازن في الجرعة، والأثر الذي تراه.",
      valueEn:
        "Three words govern every decision: precision in formulation, balance in dosage, and visible transformation.",
      sort: 6,
    },
    {
      page: "home",
      key: "home.policy.eyebrow",
      type: "text",
      valueAr: "سياسة التداول",
      valueEn: "Distribution Policy",
      sort: 7,
    },
    {
      page: "home",
      key: "home.policy.title",
      type: "text",
      valueAr: "الأدوية لا تُباع أونلاين.\nوهذا مقصود.",
      valueEn: "Medicines are not sold online.\nThat is intentional.",
      sort: 8,
    },
    {
      page: "home",
      key: "home.policy.body",
      type: "richtext",
      valueAr:
        "قانون الصيدلة ١٢٧ لسنة ١٩٥٥ وقواعد هيئة الدواء المصرية تمنع بيع الدواء للجمهور خارج الصيدلية. لذلك لا نضع سعرًا ولا زر شراء على أي دواء: نعرض البيانات المرجعية فقط، وندلّك على أقرب صيدلية، ونترك القرار للصيدلي أو الطبيب.",
      valueEn:
        "Egyptian Pharmacy Law 127/1955 and EDA regulations prohibit selling medicines to the public outside a pharmacy. That is why no medicine carries a price or buy button: we show reference data only, guide you to the nearest pharmacy, and leave the decision to licensed professionals.",
      sort: 9,
    },
    {
      page: "home",
      key: "home.about.title",
      type: "text",
      valueAr: "شركة صغيرة،\nبمعايير ليست صغيرة.",
      valueEn: "A small company,\nwith standards that are not.",
      sort: 10,
    },
    {
      page: "home",
      key: "home.about.p1",
      type: "richtext",
      valueAr:
        "بدأت VYLORA عام ٢٠١٩ بثلاث تركيبات للعناية بالبشرة، واليوم تُصنّع وتوزّع ٢٤ منتجًا بين مستحضرات تجميل ومكمّلات غذائية، مع خط أدوية نعرضه للمتخصصين الصحيين كمرجع.",
      valueEn:
        "VYLORA began in 2019 with three skincare formulations and today manufactures and distributes 24 products across cosmetics and food supplements, alongside a reference medicine line for healthcare professionals.",
      sort: 11,
    },
    {
      page: "home",
      key: "home.about.p2",
      type: "richtext",
      valueAr:
        "نعمل بمعايير التصنيع الجيد، ونُخطر كل مستحضر تجميل في قاعدة بيانات هيئة الدواء قبل تداوله، ونكتب كل ما ننشره بالعربية أولًا، لأن القراءة الواضحة جزء من السلامة.",
      valueEn:
        "We operate under GMP standards, notify every cosmetic product in the EDA database prior to release, and write in Arabic first because clear reading is part of safety.",
      sort: 12,
    },
    {
      page: "home",
      key: "home.about.founder",
      type: "text",
      valueAr: "د. [اسم المؤسس]",
      valueEn: "Dr. [Founder Name]",
      sort: 13,
    },
    {
      page: "home",
      key: "home.about.founderRole",
      type: "text",
      valueAr: "المؤسس والمدير العلمي، بيانات تجريبية",
      valueEn: "Founder & Scientific Director, sample data",
      sort: 14,
    },
    {
      page: "home",
      key: "home.about.labCaption",
      type: "text",
      valueAr: "مختبر التطوير، القاهرة الجديدة",
      valueEn: "Formulation Lab, New Cairo",
      sort: 15,
    },
    {
      page: "home",
      key: "home.about.labImage",
      type: "image",
      valueAr: labFileId,
      valueEn: labFileId,
      sort: 16,
    },
    {
      page: "home",
      key: "home.quality.title",
      type: "text",
      valueAr: "ما نستطيع إثباته،\nبأرقامه.",
      valueEn: "What we can prove,\nby the numbers.",
      sort: 17,
    },
    {
      page: "home",
      key: "home.quality.lead",
      type: "text",
      valueAr: "كل ادّعاء جودة على الموقع يقابله مرجع قابل للتحقق.",
      valueEn: "Every quality statement on this site is backed by a verifiable reference.",
      sort: 18,
    },
    {
      page: "home",
      key: "home.team.title",
      type: "text",
      valueAr: "من يوقّع على التركيبة",
      valueEn: "Who Signs Off on the Formula",
      sort: 19,
    },
    {
      page: "home",
      key: "home.team.lead",
      type: "text",
      valueAr:
        "أسماء ومؤهلات، بيانات تجريبية بالكامل، تُستبدل بفريق الشركة الحقيقي. صفحة الوظائف منفصلة.",
      valueEn:
        "Sample names and credentials to be replaced with the company's actual advisory board. Careers are listed separately.",
      sort: 20,
    },
    {
      page: "home",
      key: "home.contact.title",
      type: "text",
      valueAr: "عندنا سؤال؟\nعندنا إجابة موثّقة.",
      valueEn: "Have a question?\nWe have a documented answer.",
      sort: 21,
    },
    {
      page: "home",
      key: "home.contact.complaints",
      type: "text",
      valueAr: "كل شكوى تُسجَّل برقم متابعة وتُغلق بردّ مكتوب.",
      valueEn: "Every complaint receives a tracking number and a written resolution.",
      sort: 22,
    },
    {
      page: "footer",
      key: "footer.tagline",
      type: "text",
      valueAr: "علمٌ دقيق. توازنٌ يومي. تحوّلٌ تراه.",
      valueEn: "Science, precisely. Balance, daily. Transformation, visible.",
      sort: 1,
    },
    {
      page: "footer",
      key: "footer.legal",
      type: "text",
      valueAr:
        "المعلومات المنشورة على هذا الموقع لا تُغني عن استشارة الطبيب أو الصيدلي. الأدوية لا تُباع عبر الإنترنت.",
      valueEn:
        "Information published on this site does not replace medical or pharmacist advice. Medicines are not sold online.",
      sort: 2,
    },
    {
      page: "legal",
      key: "legal.terms",
      type: "richtext",
      valueAr:
        "تنطبق هذه الشروط على شراء مستحضرات التجميل والمكمّلات الغذائية المسجّلة لدى NFSA عبر موقع VYLORA PHARMA داخل جمهورية مصر العربية.\n\nيتم السداد نقدًا عند الاستلام فقط، وتصدر فاتورة ضريبية عربية مع كل طلب. الأدوية الموصوفة طبيًا والمستحضرات المقصورة على الصيدليات لا تُباع عبر هذا الموقع.",
      valueEn:
        "These terms govern direct purchases of notified cosmetics and NFSA-registered food supplements on VYLORA PHARMA within Egypt.\n\nPayment is cash on delivery only, with a tax invoice issued per order. Prescription and pharmacy-only items are never sold online.",
      sort: 1,
    },
    {
      page: "legal",
      key: "legal.privacy",
      type: "richtext",
      valueAr:
        "نجمع فقط البيانات اللازمة لتجهيز طلبك وتوصيله (الاسم، رقم الهاتف، العنوان، المحافظة) ولا نبيع بياناتك لأي طرف ثالث.\n\nبلاغات السلامة الدوائية تُحفظ بسرية لدى مسؤول اليقظة الدوائية للتحقيق الرقابي فقط.",
      valueEn:
        "We collect only the details necessary to fulfill and deliver your order (name, phone, address, governorate) and never sell personal data to third parties.",
      sort: 2,
    },
    {
      page: "legal",
      key: "legal.returns",
      type: "richtext",
      valueAr:
        "وفق قانون حماية المستهلك المصري ١٨١ لسنة ٢٠١٨، يحق لك الانسحاب وإرجاع المنتجات غير المفتوحة وفي عبوتها الأصلية خلال ١٤ يومًا من تاريخ الاستلام.\n\nلتقديم طلب إرجاع تواصل معنا مع ذكر رقم الطلب المطبوع على الفاتورة.",
      valueEn:
        "Under Egyptian Consumer Protection Law 181/2018, you may return unopened products in their original packaging within 14 days of delivery.\n\nContact us with your order code printed on the invoice to initiate a return.",
      sort: 3,
    },
    {
      page: "legal",
      key: "legal.shipping",
      type: "richtext",
      valueAr:
        "يتم الشحن إلى جميع محافظات مصر (٢٧ محافظة). يُشحن الطلب خلال ٢٤ إلى ٤٨ ساعة عمل من تأكيد العنوان هاتفيًا.\n\nالشحن مجاني للطلبات فوق ٧٥٠ ج.م، وتُحسب الرسوم حسب المحافظة لما دون ذلك.",
      valueEn:
        "We ship to all 27 Egyptian governorates within 24–48 business hours after phone confirmation.\n\nShipping is free on orders over EGP 750; below that, fees are calculated by governorate.",
      sort: 4,
    },
  ];

  for (const b of blocks) {
    await db
      .insert(contentBlocks)
      .values({ id: ulid(), ...b })
      .onConflictDoNothing();
  }

  // 12. Sample orders (2 in different statuses)
  const existingOrders = await db.select({ id: orders.id }).from(orders).limit(1);
  if (existingOrders.length === 0) {
    const order1Id = "order-sample-1042";
    const sub1 = 480 + 220;
    const ship1 = 50;
    await db.insert(orders).values({
      id: order1Id,
      code: "VY-1042",
      status: "confirmed",
      customerName: "أحمد محمود [تجريبي]",
      phone: "01012345678",
      governorate: "cairo",
      city: "القاهرة الجديدة",
      address: "التجمع الخامس، حي الياسمين، فيلا ١٤",
      notes: "الاتصال قبل الوصول بنصف ساعة",
      subtotal: sub1,
      shipping: ship1,
      vat: computeVatFromGross(sub1, 0.14),
      total: sub1 + ship1,
      paymentMethod: "cod",
      invoiceNumber: "INV-2027-1042",
      placedAt: new Date("2027-01-01T11:30:00Z"),
      confirmedAt: new Date("2027-01-01T14:00:00Z"),
    });
    await db.insert(orderItems).values([
      {
        id: ulid(),
        orderId: order1Id,
        productId: "prod-hydrating-serum",
        nameAr: "سيروم الترطيب اليومي",
        nameEn: "Daily Hydrating Serum",
        sku: "VYL-COS-001",
        qty: 1,
        unitPrice: 480,
        vat: computeVatFromGross(480, 0.14),
        lineTotal: 480,
      },
      {
        id: ulid(),
        orderId: order1Id,
        productId: "prod-vit-d3",
        nameAr: "فيتامين د٣ ١٠٠٠ وحدة",
        nameEn: "Vitamin D3 1000 IU",
        sku: "VYL-SUP-001",
        qty: 1,
        unitPrice: 220,
        vat: computeVatFromGross(220, 0.14),
        lineTotal: 220,
      },
    ]);
    await db.insert(orderEvents).values([
      {
        id: ulid(),
        orderId: order1Id,
        status: "new",
        note: "تم استلام الطلب عبر الموقع",
        actorAdminId: null,
      },
      {
        id: ulid(),
        orderId: order1Id,
        status: "confirmed",
        note: "تم تأكيد العنوان هاتفيًا",
        actorAdminId: ownerId,
      },
    ]);

    const order2Id = "order-sample-1043";
    const sub2 = 650 * 2;
    await db.insert(orders).values({
      id: order2Id,
      code: "VY-1043",
      status: "new",
      customerName: "منى علي [تجريبي]",
      phone: "01198765432",
      governorate: "alexandria",
      city: "سموحة",
      address: "شارع فوزي معاذ، عمارة ٧، شقة ٤",
      notes: "",
      subtotal: sub2,
      shipping: 0,
      vat: computeVatFromGross(sub2, 0.14),
      total: sub2,
      paymentMethod: "cod",
      invoiceNumber: "INV-2027-1043",
      placedAt: new Date("2027-01-01T18:15:00Z"),
    });
    await db.insert(orderItems).values([
      {
        id: ulid(),
        orderId: order2Id,
        productId: "prod-night-cream",
        nameAr: "كريم ليلي مغذٍّ",
        nameEn: "Nourishing Night Cream",
        sku: "VYL-COS-002",
        qty: 2,
        unitPrice: 650,
        vat: computeVatFromGross(1300, 0.14),
        lineTotal: 1300,
      },
    ]);
    await db.insert(orderEvents).values([
      {
        id: ulid(),
        orderId: order2Id,
        status: "new",
        note: "بانتظار مكالمة التأكيد",
        actorAdminId: null,
      },
    ]);
  }

  // 13. Sample HCP accounts (1 approved, 1 pending)
  const existingHcp = await db.select({ id: hcpAccounts.id }).from(hcpAccounts).limit(1);
  if (existingHcp.length === 0) {
    const hcpPass = await hashPassword("HcpDemo!2027");
    await db.insert(hcpAccounts).values([
      {
        id: "hcp-sample-approved",
        name: "د. هالة سامي [تجريبي]",
        email: "hcp@vylorapharma.eg",
        passwordHash: hcpPass,
        licenseNo: "EG-MED-44821 [SAMPLE]",
        syndicate: "نقابة أطباء مصر",
        specialty: "باطنة عامة",
        workplace: "مستشفى القاهرة التخصصي [تجريبي]",
        status: "approved",
        reviewedBy: ownerId,
        reviewedAt: new Date("2026-12-20T10:00:00Z"),
        note: "حساب تجريبي معتمد للاختبار",
      },
      {
        id: "hcp-sample-pending",
        name: "د. يوسف كمال [تجريبي]",
        email: "pending@vylorapharma.eg",
        passwordHash: hcpPass,
        licenseNo: "EG-PH-77102 [SAMPLE]",
        syndicate: "نقابة صيادلة القاهرة",
        specialty: "صيدلة إكلينيكية",
        workplace: "صيدلية النور [تجريبي]",
        status: "pending",
        note: "",
      },
    ]);
  }

  console.log("Seed completed successfully!");
  console.log(`Admin login: ${adminEmail} / ${adminPassword}`);
  console.log("Approved HCP login: hcp@vylorapharma.eg / HcpDemo!2027");
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  });
