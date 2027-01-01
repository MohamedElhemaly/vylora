import { getIronSession, type SessionOptions } from "iron-session";
import { cookies } from "next/headers";
import { hash, verify } from "@node-rs/argon2";
import { eq, and, gt } from "drizzle-orm";
import { ulid } from "ulid";
import { db } from "@/db";
import { admins, sessions, hcpAccounts, type AdminRole } from "@/db/schema";

export interface AdminSessionData {
  sessionId?: string;
  adminId?: string;
  role?: AdminRole;
  name?: string;
  email?: string;
}

export interface HcpSessionData {
  hcpAccountId?: string;
  name?: string;
  licenseNo?: string;
  status?: string;
}

const SESSION_PASSWORD =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 32
    ? process.env.SESSION_SECRET
    : "vylora-dev-session-secret-key-at-least-32-chars-2027";

const ADMIN_SESSION_OPTIONS: SessionOptions = {
  password: SESSION_PASSWORD,
  cookieName: "vylora_admin_session",
  cookieOptions: {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7, // 7 days
  },
};

const HCP_SESSION_OPTIONS: SessionOptions = {
  password: SESSION_PASSWORD,
  cookieName: "vylora_hcp_session",
  cookieOptions: {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24, // 24 hours
  },
};

export async function hashPassword(password: string): Promise<string> {
  return hash(password, {
    memoryCost: 19456,
    timeCost: 2,
    outputLen: 32,
    parallelism: 1,
  });
}

export async function verifyPassword(
  storedHash: string,
  password: string
): Promise<boolean> {
  try {
    return await verify(storedHash, password);
  } catch {
    return false;
  }
}

export async function getAdminSession() {
  const cookieStore = await cookies();
  return getIronSession<AdminSessionData>(cookieStore, ADMIN_SESSION_OPTIONS);
}

export async function createAdminSession(admin: {
  id: string;
  role: AdminRole;
  name: string;
  email: string;
}) {
  const sessionId = ulid();
  const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24 * 7);
  await db.insert(sessions).values({
    id: sessionId,
    adminId: admin.id,
    expiresAt,
  });
  const session = await getAdminSession();
  session.sessionId = sessionId;
  session.adminId = admin.id;
  session.role = admin.role;
  session.name = admin.name;
  session.email = admin.email;
  await session.save();
}

export async function destroyAdminSession() {
  const session = await getAdminSession();
  if (session.sessionId) {
    await db.delete(sessions).where(eq(sessions.id, session.sessionId));
  }
  session.destroy();
}

export async function getCurrentAdmin(): Promise<{
  id: string;
  email: string;
  name: string;
  role: AdminRole;
} | null> {
  try {
    const session = await getAdminSession();
    if (!session.adminId || !session.sessionId) return null;

    const now = new Date();
    const validSession = await db
      .select({ id: sessions.id })
      .from(sessions)
      .where(
        and(eq(sessions.id, session.sessionId), gt(sessions.expiresAt, now))
      )
      .limit(1);

    if (validSession.length === 0) return null;

    const [admin] = await db
      .select({
        id: admins.id,
        email: admins.email,
        name: admins.name,
        role: admins.role,
        active: admins.active,
      })
      .from(admins)
      .where(eq(admins.id, session.adminId))
      .limit(1);

    if (!admin || !admin.active) return null;
    return {
      id: admin.id,
      email: admin.email,
      name: admin.name,
      role: admin.role,
    };
  } catch {
    return null;
  }
}

export async function requireAdmin(allowedRoles?: AdminRole[]) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    throw new AuthError("UNAUTHORIZED", "يجب تسجيل الدخول أولًا", 401);
  }
  if (allowedRoles && !allowedRoles.includes(admin.role)) {
    throw new AuthError("FORBIDDEN", "ليست لديك صلاحية لتنفيذ هذا الإجراء", 403);
  }
  return admin;
}

export class AuthError extends Error {
  constructor(
    public readonly code: string,
    message: string,
    public readonly statusCode: number = 401
  ) {
    super(message);
    this.name = "AuthError";
  }
}

export async function getHcpSession() {
  const cookieStore = await cookies();
  return getIronSession<HcpSessionData>(cookieStore, HCP_SESSION_OPTIONS);
}

export async function getCurrentHcp() {
  try {
    const session = await getHcpSession();
    if (!session.hcpAccountId) return null;
    const [account] = await db
      .select({
        id: hcpAccounts.id,
        name: hcpAccounts.name,
        email: hcpAccounts.email,
        licenseNo: hcpAccounts.licenseNo,
        syndicate: hcpAccounts.syndicate,
        specialty: hcpAccounts.specialty,
        workplace: hcpAccounts.workplace,
        status: hcpAccounts.status,
      })
      .from(hcpAccounts)
      .where(eq(hcpAccounts.id, session.hcpAccountId))
      .limit(1);
    if (!account || account.status !== "approved") return null;
    return account;
  } catch {
    return null;
  }
}

export async function createHcpSession(account: {
  id: string;
  name: string;
  licenseNo: string;
  status: string;
}) {
  const session = await getHcpSession();
  session.hcpAccountId = account.id;
  session.name = account.name;
  session.licenseNo = account.licenseNo;
  session.status = account.status;
  await session.save();
}

export async function destroyHcpSession() {
  const session = await getHcpSession();
  session.destroy();
}
