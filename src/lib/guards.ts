import type { SaleMode } from "@/db/schema";

export class NotBuyableError extends Error {
  public readonly statusCode = 422;
  public readonly code = "NOT_BUYABLE";

  constructor(
    public readonly saleMode: SaleMode | string,
    message: string = "هذا المنتج غير متاح للشراء عبر الموقع"
  ) {
    super(message);
    this.name = "NotBuyableError";
  }
}

export class OutOfStockError extends Error {
  public readonly statusCode = 422;
  public readonly code = "OUT_OF_STOCK";

  constructor(
    public readonly available: number,
    message: string = "الكمية المطلوبة غير متوفرة في المخزون"
  ) {
    super(message);
    this.name = "OutOfStockError";
  }
}

export interface BuyableProductInput {
  id: string;
  saleMode: SaleMode;
  overridesCategoryMode?: boolean | null;
  categorySaleMode?: SaleMode | null;
  stock?: number | null;
  status?: string | null;
}

/**
 * Computes the effective sale mode of a product, honoring category inheritance.
 * If overridesCategoryMode is true, product.saleMode wins; otherwise categorySaleMode wins.
 */
export function resolveEffectiveSaleMode(product: {
  saleMode: SaleMode;
  overridesCategoryMode?: boolean | null;
  categorySaleMode?: SaleMode | null;
}): SaleMode {
  if (product.overridesCategoryMode) {
    return product.saleMode;
  }
  if (product.categorySaleMode) {
    return product.categorySaleMode;
  }
  return product.saleMode;
}

/**
 * Non-negotiable server guard.
 * Every cart, checkout, and order creation path MUST call this.
 * Throws NotBuyableError unless the effective sale mode is strictly 'buy'.
 */
export function assertBuyable(product: BuyableProductInput): void {
  const effectiveMode = resolveEffectiveSaleMode(product);
  if (effectiveMode !== "buy") {
    throw new NotBuyableError(
      effectiveMode,
      "هذا المنتج غير متاح للشراء عبر الموقع"
    );
  }
  if (product.status && product.status !== "published") {
    throw new NotBuyableError(
      "hidden",
      "هذا المنتج غير متاح للشراء عبر الموقع"
    );
  }
}

/**
 * Asserts a buyable product has enough stock to fulfill requested quantity.
 */
export function assertStockAvailable(
  stock: number,
  requestedQty: number
): void {
  if (requestedQty <= 0 || !Number.isInteger(requestedQty)) {
    throw new OutOfStockError(stock, "الكمية غير صالحة");
  }
  if (stock < requestedQty) {
    throw new OutOfStockError(
      Math.max(0, stock),
      stock <= 0
        ? "هذا المنتج نفد من المخزون حاليًا"
        : `الكمية المتاحة في المخزون هي ${stock} فقط`
    );
  }
}

export function isPriceVisible(saleMode: SaleMode): boolean {
  return saleMode === "buy";
}

export function isReferenceProduct(saleMode: SaleMode): boolean {
  return saleMode === "reference";
}

export function isPharmacyOnly(saleMode: SaleMode): boolean {
  return saleMode === "pharmacy_only";
}
