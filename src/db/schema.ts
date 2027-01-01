import {
  sqliteTable,
  text,
  integer,
  real,
  blob,
  uniqueIndex,
  index,
  primaryKey,
} from "drizzle-orm/sqlite-core";

export type SaleMode = "buy" | "pharmacy_only" | "reference" | "hidden";
export type AdminRole = "owner" | "editor";
export type ProductStatus = "draft" | "published" | "archived";
export type OrderStatus =
  | "new"
  | "confirmed"
  | "packed"
  | "shipped"
  | "delivered"
  | "returned"
  | "cancelled";
export type HcpStatus = "pending" | "approved" | "rejected";
export type ContentBlockType = "text" | "richtext" | "image" | "number";
export type PostStatus = "draft" | "published";

const timestamps = {
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
};

export const admins = sqliteTable(
  "admins",
  {
    id: text("id").primaryKey(),
    email: text("email").notNull(),
    passwordHash: text("password_hash").notNull(),
    name: text("name").notNull(),
    role: text("role").$type<AdminRole>().notNull().default("editor"),
    active: integer("active", { mode: "boolean" }).notNull().default(true),
    ...timestamps,
  },
  (t) => [uniqueIndex("admins_email_idx").on(t.email)]
);

export const sessions = sqliteTable("sessions", {
  id: text("id").primaryKey(),
  adminId: text("admin_id")
    .notNull()
    .references(() => admins.id, { onDelete: "cascade" }),
  expiresAt: integer("expires_at", { mode: "timestamp_ms" }).notNull(),
  ...timestamps,
});

export const settings = sqliteTable("settings", {
  key: text("key").primaryKey(),
  valueJson: text("value_json").notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const counters = sqliteTable("counters", {
  key: text("key").primaryKey(),
  value: integer("value").notNull().default(1000),
});

export const files = sqliteTable("files", {
  id: text("id").primaryKey(),
  filename: text("filename").notNull(),
  mime: text("mime").notNull(),
  bytes: integer("bytes").notNull(),
  width: integer("width").notNull().default(0),
  height: integer("height").notNull().default(0),
  data: blob("data", { mode: "buffer" }).notNull(),
  ...timestamps,
});

export const categories = sqliteTable(
  "categories",
  {
    id: text("id").primaryKey(),
    slug: text("slug").notNull(),
    nameAr: text("name_ar").notNull(),
    nameEn: text("name_en").notNull(),
    kickerEn: text("kicker_en").notNull().default(""),
    descriptionAr: text("description_ar").notNull().default(""),
    descriptionEn: text("description_en").notNull().default(""),
    imageId: text("image_id").references(() => files.id, {
      onDelete: "set null",
    }),
    saleMode: text("sale_mode").$type<SaleMode>().notNull().default("buy"),
    sort: integer("sort").notNull().default(0),
    visible: integer("visible", { mode: "boolean" }).notNull().default(true),
    ...timestamps,
  },
  (t) => [uniqueIndex("categories_slug_idx").on(t.slug)]
);

export const products = sqliteTable(
  "products",
  {
    id: text("id").primaryKey(),
    slug: text("slug").notNull(),
    nameAr: text("name_ar").notNull(),
    nameEn: text("name_en").notNull(),
    categoryId: text("category_id")
      .notNull()
      .references(() => categories.id, { onDelete: "restrict" }),
    saleMode: text("sale_mode").$type<SaleMode>().notNull().default("buy"),
    overridesCategoryMode: integer("overrides_category_mode", {
      mode: "boolean",
    })
      .notNull()
      .default(false),
    brandLine: text("brand_line").notNull().default(""),
    price: integer("price").notNull().default(0), // integer EGP (or piasters? prompt uses whole EGP like 480, 650, 220)
    compareAtPrice: integer("compare_at_price"),
    cost: integer("cost"),
    vatRate: real("vat_rate").notNull().default(0.14),
    currency: text("currency").notNull().default("EGP"),
    stock: integer("stock").notNull().default(0),
    lowStockThreshold: integer("low_stock_threshold").notNull().default(10),
    sku: text("sku").notNull(),
    shortAr: text("short_ar").notNull().default(""),
    shortEn: text("short_en").notNull().default(""),
    descriptionAr: text("description_ar").notNull().default(""),
    descriptionEn: text("description_en").notNull().default(""),
    ingredientsAr: text("ingredients_ar").notNull().default(""),
    ingredientsEn: text("ingredients_en").notNull().default(""),
    usageAr: text("usage_ar").notNull().default(""),
    usageEn: text("usage_en").notNull().default(""),
    edaNotificationNo: text("eda_notification_no").notNull().default(""),
    nfsaRegNo: text("nfsa_reg_no").notNull().default(""),
    gmpRef: text("gmp_ref").notNull().default(""),
    dosageForm: text("dosage_form").notNull().default(""),
    strength: text("strength").notNull().default(""),
    manufacturer: text("manufacturer").notNull().default(""),
    schedule: text("schedule").notNull().default(""),
    featured: integer("featured", { mode: "boolean" }).notNull().default(false),
    isNew: integer("is_new", { mode: "boolean" }).notNull().default(false),
    bestseller: integer("bestseller", { mode: "boolean" })
      .notNull()
      .default(false),
    isPromotional: integer("is_promotional", { mode: "boolean" })
      .notNull()
      .default(false),
    promoApprovalId: text("promo_approval_id").references(
      () => promoApprovals.id,
      { onDelete: "set null" }
    ),
    seoTitleAr: text("seo_title_ar").notNull().default(""),
    seoTitleEn: text("seo_title_en").notNull().default(""),
    seoDescAr: text("seo_desc_ar").notNull().default(""),
    seoDescEn: text("seo_desc_en").notNull().default(""),
    status: text("status").$type<ProductStatus>().notNull().default("draft"),
    publishedAt: integer("published_at", { mode: "timestamp_ms" }),
    sort: integer("sort").notNull().default(0),
    ...timestamps,
  },
  (t) => [
    uniqueIndex("products_slug_idx").on(t.slug),
    index("products_category_status_idx").on(t.categoryId, t.status),
  ]
);

export const productImages = sqliteTable("product_images", {
  id: text("id").primaryKey(),
  productId: text("product_id")
    .notNull()
    .references(() => products.id, { onDelete: "cascade" }),
  fileId: text("file_id")
    .notNull()
    .references(() => files.id, { onDelete: "cascade" }),
  altAr: text("alt_ar").notNull().default(""),
  altEn: text("alt_en").notNull().default(""),
  sort: integer("sort").notNull().default(0),
  ...timestamps,
});

export const carts = sqliteTable(
  "carts",
  {
    id: text("id").primaryKey(),
    token: text("token").notNull(),
    ...timestamps,
  },
  (t) => [uniqueIndex("carts_token_idx").on(t.token)]
);

export const cartItems = sqliteTable(
  "cart_items",
  {
    id: text("id").primaryKey(),
    cartId: text("cart_id")
      .notNull()
      .references(() => carts.id, { onDelete: "cascade" }),
    productId: text("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    qty: integer("qty").notNull().default(1),
    unitPriceSnapshot: integer("unit_price_snapshot").notNull().default(0),
    ...timestamps,
  },
  (t) => [uniqueIndex("cart_items_cart_product_idx").on(t.cartId, t.productId)]
);

export const orders = sqliteTable(
  "orders",
  {
    id: text("id").primaryKey(),
    code: text("code").notNull(),
    status: text("status").$type<OrderStatus>().notNull().default("new"),
    customerName: text("customer_name").notNull(),
    phone: text("phone").notNull(),
    governorate: text("governorate").notNull(),
    city: text("city").notNull(),
    address: text("address").notNull(),
    notes: text("notes").notNull().default(""),
    internalNote: text("internal_note").notNull().default(""),
    subtotal: integer("subtotal").notNull(),
    shipping: integer("shipping").notNull(),
    vat: integer("vat").notNull(),
    total: integer("total").notNull(),
    paymentMethod: text("payment_method").notNull().default("cod"),
    invoiceNumber: text("invoice_number").notNull(),
    placedAt: integer("placed_at", { mode: "timestamp_ms" }).notNull(),
    confirmedAt: integer("confirmed_at", { mode: "timestamp_ms" }),
    deliveredAt: integer("delivered_at", { mode: "timestamp_ms" }),
    ...timestamps,
  },
  (t) => [
    uniqueIndex("orders_code_idx").on(t.code),
    index("orders_status_placed_idx").on(t.status, t.placedAt),
  ]
);

export const orderItems = sqliteTable("order_items", {
  id: text("id").primaryKey(),
  orderId: text("order_id")
    .notNull()
    .references(() => orders.id, { onDelete: "cascade" }),
  productId: text("product_id").references(() => products.id, {
    onDelete: "set null",
  }),
  nameAr: text("name_ar").notNull(),
  nameEn: text("name_en").notNull(),
  sku: text("sku").notNull(),
  qty: integer("qty").notNull(),
  unitPrice: integer("unit_price").notNull(),
  vat: integer("vat").notNull(),
  lineTotal: integer("line_total").notNull(),
  ...timestamps,
});

export const orderEvents = sqliteTable("order_events", {
  id: text("id").primaryKey(),
  orderId: text("order_id")
    .notNull()
    .references(() => orders.id, { onDelete: "cascade" }),
  status: text("status").$type<OrderStatus>().notNull(),
  note: text("note").notNull().default(""),
  actorAdminId: text("actor_admin_id").references(() => admins.id, {
    onDelete: "set null",
  }),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const contentBlocks = sqliteTable(
  "content_blocks",
  {
    id: text("id").primaryKey(),
    page: text("page").notNull(),
    key: text("key").notNull(),
    type: text("type").$type<ContentBlockType>().notNull().default("text"),
    valueAr: text("value_ar").notNull().default(""),
    valueEn: text("value_en").notNull().default(""),
    sort: integer("sort").notNull().default(0),
    ...timestamps,
  },
  (t) => [uniqueIndex("content_blocks_page_key_idx").on(t.page, t.key)]
);

export const teamMembers = sqliteTable("team_members", {
  id: text("id").primaryKey(),
  nameAr: text("name_ar").notNull(),
  nameEn: text("name_en").notNull(),
  roleAr: text("role_ar").notNull(),
  roleEn: text("role_en").notNull(),
  credentialsAr: text("credentials_ar").notNull().default(""),
  credentialsEn: text("credentials_en").notNull().default(""),
  photoId: text("photo_id").references(() => files.id, { onDelete: "set null" }),
  advisory: integer("advisory", { mode: "boolean" }).notNull().default(false),
  sort: integer("sort").notNull().default(0),
  visible: integer("visible", { mode: "boolean" }).notNull().default(true),
  ...timestamps,
});

export const posts = sqliteTable(
  "posts",
  {
    id: text("id").primaryKey(),
    slug: text("slug").notNull(),
    titleAr: text("title_ar").notNull(),
    titleEn: text("title_en").notNull(),
    excerptAr: text("excerpt_ar").notNull().default(""),
    excerptEn: text("excerpt_en").notNull().default(""),
    bodyAr: text("body_ar").notNull().default(""),
    bodyEn: text("body_en").notNull().default(""),
    coverId: text("cover_id").references(() => files.id, {
      onDelete: "set null",
    }),
    category: text("category").notNull().default("skincare"),
    categoryAr: text("category_ar").notNull().default(""),
    categoryEn: text("category_en").notNull().default(""),
    publishedAt: integer("published_at", { mode: "timestamp_ms" }),
    status: text("status").$type<PostStatus>().notNull().default("draft"),
    ...timestamps,
  },
  (t) => [uniqueIndex("posts_slug_idx").on(t.slug)]
);

export const promoApprovals = sqliteTable("promo_approvals", {
  id: text("id").primaryKey(),
  number: text("number").notNull(),
  issuer: text("issuer").notNull(),
  validFrom: text("valid_from").notNull(),
  validUntil: text("valid_until").notNull(),
  qrTarget: text("qr_target").notNull(),
  pages: text("pages").notNull().default("[]"), // JSON array of page keys/paths
  note: text("note").notNull().default(""),
  ...timestamps,
});

export const banners = sqliteTable("banners", {
  id: text("id").primaryKey(),
  placement: text("placement").notNull(),
  eyebrowAr: text("eyebrow_ar").notNull().default(""),
  eyebrowEn: text("eyebrow_en").notNull().default(""),
  titleAr: text("title_ar").notNull(),
  titleEn: text("title_en").notNull(),
  bodyAr: text("body_ar").notNull().default(""),
  bodyEn: text("body_en").notNull().default(""),
  ctaLabelAr: text("cta_label_ar").notNull().default(""),
  ctaLabelEn: text("cta_label_en").notNull().default(""),
  badgeAr: text("badge_ar").notNull().default(""),
  badgeEn: text("badge_en").notNull().default(""),
  href: text("href").notNull().default("/shop"),
  imageId: text("image_id").references(() => files.id, { onDelete: "set null" }),
  startsAt: text("starts_at").notNull().default(""),
  endsAt: text("ends_at").notNull().default(""),
  promoApprovalId: text("promo_approval_id").references(
    () => promoApprovals.id,
    { onDelete: "set null" }
  ),
  active: integer("active", { mode: "boolean" }).notNull().default(true),
  ...timestamps,
});

export const pharmacies = sqliteTable("pharmacies", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  nameEn: text("name_en").notNull().default(""),
  governorate: text("governorate").notNull(),
  area: text("area").notNull(),
  address: text("address").notNull(),
  phone: text("phone").notNull(),
  hours: text("hours").notNull().default("9:00 AM - 11:00 PM"),
  lat: real("lat"),
  lng: real("lng"),
  active: integer("active", { mode: "boolean" }).notNull().default(true),
  ...timestamps,
});

export const productPharmacies = sqliteTable(
  "product_pharmacies",
  {
    productId: text("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    pharmacyId: text("pharmacy_id")
      .notNull()
      .references(() => pharmacies.id, { onDelete: "cascade" }),
    availability: text("availability").notNull().default("in_stock"), // in_stock | on_request
  },
  (t) => [primaryKey({ columns: [t.productId, t.pharmacyId] })]
);

export const hcpAccounts = sqliteTable(
  "hcp_accounts",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    email: text("email").notNull().default(""),
    passwordHash: text("password_hash").notNull().default(""),
    licenseNo: text("license_no").notNull(),
    syndicate: text("syndicate").notNull(),
    specialty: text("specialty").notNull(),
    workplace: text("workplace").notNull(),
    documentFileId: text("document_file_id").references(() => files.id, {
      onDelete: "set null",
    }),
    status: text("status").$type<HcpStatus>().notNull().default("pending"),
    reviewedBy: text("reviewed_by").references(() => admins.id, {
      onDelete: "set null",
    }),
    reviewedAt: integer("reviewed_at", { mode: "timestamp_ms" }),
    note: text("note").notNull().default(""),
    ...timestamps,
  },
  (t) => [index("hcp_accounts_status_idx").on(t.status)]
);

export const hcpAccessLog = sqliteTable("hcp_access_log", {
  id: text("id").primaryKey(),
  hcpAccountId: text("hcp_account_id")
    .notNull()
    .references(() => hcpAccounts.id, { onDelete: "cascade" }),
  path: text("path").notNull(),
  ip: text("ip").notNull().default(""),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const adverseEvents = sqliteTable(
  "adverse_events",
  {
    id: text("id").primaryKey(),
    refCode: text("ref_code").notNull(),
    reporterName: text("reporter_name").notNull(),
    reporterPhone: text("reporter_phone").notNull(),
    reporterEmail: text("reporter_email").notNull().default(""),
    reporterType: text("reporter_type").notNull().default("patient"), // patient | hcp | pharmacist
    productName: text("product_name").notNull(),
    batchNo: text("batch_no").notNull().default(""),
    severity: text("severity").notNull().default("mild"), // mild | moderate | severe | quality
    description: text("description").notNull(),
    status: text("status").notNull().default("open"), // open | reviewing | closed
    ...timestamps,
  },
  (t) => [uniqueIndex("adverse_events_ref_code_idx").on(t.refCode)]
);

export const auditLog = sqliteTable("audit_log", {
  id: text("id").primaryKey(),
  actorAdminId: text("actor_admin_id").references(() => admins.id, {
    onDelete: "set null",
  }),
  entity: text("entity").notNull(),
  entityId: text("entity_id").notNull(),
  action: text("action").notNull(),
  beforeJson: text("before_json"),
  afterJson: text("after_json"),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});
