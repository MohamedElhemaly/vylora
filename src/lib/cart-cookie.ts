import crypto from "node:crypto";
import { cookies } from "next/headers";
import { eq } from "drizzle-orm";
import { ulid } from "ulid";
import { db } from "@/db";
import { carts } from "@/db/schema";

const COOKIE_NAME = "vylora_cart";
const CART_SECRET =
  process.env.CART_SECRET && process.env.CART_SECRET.length >= 16
    ? process.env.CART_SECRET
    : "vylora-dev-cart-secret-key-at-least-32-chars";

function signToken(token: string): string {
  const sig = crypto
    .createHmac("sha256", CART_SECRET)
    .update(token)
    .digest("base64url");
  return `${token}.${sig}`;
}

function verifyToken(signed: string | undefined): string | null {
  if (!signed) return null;
  const parts = signed.split(".");
  if (parts.length !== 2) return null;
  const [token, sig] = parts;
  const expected = crypto
    .createHmac("sha256", CART_SECRET)
    .update(token)
    .digest("base64url");
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return null;
  return token;
}

export async function getCartId(createIfMissing: boolean = false): Promise<string | null> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(COOKIE_NAME)?.value;
  const token = verifyToken(raw);

  if (token) {
    const [existing] = await db
      .select({ id: carts.id })
      .from(carts)
      .where(eq(carts.token, token))
      .limit(1);
    if (existing) return existing.id;
  }

  if (!createIfMissing) return null;

  const newToken = token || crypto.randomBytes(24).toString("base64url");
  const newId = ulid();
  await db.insert(carts).values({
    id: newId,
    token: newToken,
  });

  cookieStore.set(COOKIE_NAME, signToken(newToken), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30, // 30 days
  });

  return newId;
}
