import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { ulid } from "ulid";
import { db } from "@/db";
import {
  teamMembers,
  posts,
  banners,
  promoApprovals,
  pharmacies,
  adverseEvents,
  admins,
} from "@/db/schema";
import { requireAdmin, AuthError, hashPassword } from "@/lib/auth";
import { writeAuditLog } from "@/lib/audit";

type EntityKind =
  | "team"
  | "post"
  | "banner"
  | "approval"
  | "pharmacy"
  | "adverse_event"
  | "admin";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      entity: EntityKind;
      action: "create" | "update" | "delete";
      id?: string;
      data?: Record<string, unknown>;
    };

    const requiredRole = body.entity === "admin" ? (["owner"] as const) : (["owner", "editor"] as const);
    const admin = await requireAdmin([...requiredRole]);
    const data = body.data || {};
    const now = new Date();

    if (body.entity === "team") {
      if (body.action === "delete" && body.id) {
        await db.delete(teamMembers).where(eq(teamMembers.id, body.id));
      } else if (body.action === "update" && body.id) {
        await db
          .update(teamMembers)
          .set({
            nameAr: String(data.nameAr ?? ""),
            nameEn: String(data.nameEn ?? ""),
            roleAr: String(data.roleAr ?? ""),
            roleEn: String(data.roleEn ?? ""),
            credentialsAr: String(data.credentialsAr ?? ""),
            credentialsEn: String(data.credentialsEn ?? ""),
            advisory: Boolean(data.advisory),
            visible: data.visible !== undefined ? Boolean(data.visible) : true,
            sort: Number(data.sort ?? 0),
            updatedAt: now,
          })
          .where(eq(teamMembers.id, body.id));
      } else {
        const id = ulid();
        await db.insert(teamMembers).values({
          id,
          nameAr: String(data.nameAr ?? ""),
          nameEn: String(data.nameEn ?? ""),
          roleAr: String(data.roleAr ?? ""),
          roleEn: String(data.roleEn ?? ""),
          credentialsAr: String(data.credentialsAr ?? ""),
          credentialsEn: String(data.credentialsEn ?? ""),
          advisory: Boolean(data.advisory),
          visible: true,
          sort: Number(data.sort ?? 10),
        });
      }
    } else if (body.entity === "post") {
      if (body.action === "delete" && body.id) {
        await db.delete(posts).where(eq(posts.id, body.id));
      } else if (body.action === "update" && body.id) {
        await db
          .update(posts)
          .set({
            slug: String(data.slug ?? ""),
            titleAr: String(data.titleAr ?? ""),
            titleEn: String(data.titleEn ?? ""),
            excerptAr: String(data.excerptAr ?? ""),
            excerptEn: String(data.excerptEn ?? ""),
            bodyAr: String(data.bodyAr ?? ""),
            bodyEn: String(data.bodyEn ?? ""),
            category: String(data.category ?? "skincare"),
            categoryAr: String(data.categoryAr ?? ""),
            categoryEn: String(data.categoryEn ?? ""),
            status: data.status === "published" ? "published" : "draft",
            publishedAt: data.status === "published" ? now : null,
            updatedAt: now,
          })
          .where(eq(posts.id, body.id));
      } else {
        await db.insert(posts).values({
          id: ulid(),
          slug: String(data.slug ?? `post-${Date.now()}`),
          titleAr: String(data.titleAr ?? ""),
          titleEn: String(data.titleEn ?? ""),
          excerptAr: String(data.excerptAr ?? ""),
          excerptEn: String(data.excerptEn ?? ""),
          bodyAr: String(data.bodyAr ?? ""),
          bodyEn: String(data.bodyEn ?? ""),
          category: String(data.category ?? "skincare"),
          categoryAr: String(data.categoryAr ?? "العناية بالبشرة"),
          categoryEn: String(data.categoryEn ?? "SKINCARE"),
          status: data.status === "published" ? "published" : "draft",
          publishedAt: data.status === "published" ? now : null,
        });
      }
    } else if (body.entity === "banner" && body.id && body.action === "update") {
      await db
        .update(banners)
        .set({
          eyebrowAr: String(data.eyebrowAr ?? ""),
          eyebrowEn: String(data.eyebrowEn ?? ""),
          titleAr: String(data.titleAr ?? ""),
          titleEn: String(data.titleEn ?? ""),
          bodyAr: String(data.bodyAr ?? ""),
          bodyEn: String(data.bodyEn ?? ""),
          ctaLabelAr: String(data.ctaLabelAr ?? ""),
          ctaLabelEn: String(data.ctaLabelEn ?? ""),
          badgeAr: String(data.badgeAr ?? ""),
          badgeEn: String(data.badgeEn ?? ""),
          href: String(data.href ?? "/shop"),
          promoApprovalId: data.promoApprovalId ? String(data.promoApprovalId) : null,
          active: Boolean(data.active),
          updatedAt: now,
        })
        .where(eq(banners.id, body.id));
    } else if (body.entity === "approval") {
      if (body.action === "update" && body.id) {
        await db
          .update(promoApprovals)
          .set({
            number: String(data.number ?? ""),
            issuer: String(data.issuer ?? ""),
            validFrom: String(data.validFrom ?? ""),
            validUntil: String(data.validUntil ?? ""),
            qrTarget: String(data.qrTarget ?? `/approval/${body.id}`),
            pages: String(data.pages ?? "[]"),
            note: String(data.note ?? ""),
            updatedAt: now,
          })
          .where(eq(promoApprovals.id, body.id));
      } else if (body.action === "create") {
        const id = ulid();
        await db.insert(promoApprovals).values({
          id,
          number: String(data.number ?? ""),
          issuer: String(data.issuer ?? ""),
          validFrom: String(data.validFrom ?? ""),
          validUntil: String(data.validUntil ?? ""),
          qrTarget: String(data.qrTarget ?? `/approval/${id}`),
          pages: String(data.pages ?? "[]"),
          note: String(data.note ?? ""),
        });
      } else if (body.action === "delete" && body.id) {
        await db.delete(promoApprovals).where(eq(promoApprovals.id, body.id));
      }
    } else if (body.entity === "pharmacy") {
      if (body.action === "delete" && body.id) {
        await db.delete(pharmacies).where(eq(pharmacies.id, body.id));
      } else if (body.action === "update" && body.id) {
        await db
          .update(pharmacies)
          .set({
            name: String(data.name ?? ""),
            governorate: String(data.governorate ?? "cairo"),
            area: String(data.area ?? ""),
            address: String(data.address ?? ""),
            phone: String(data.phone ?? ""),
            hours: String(data.hours ?? "9:00 AM - 11:00 PM"),
            active: Boolean(data.active),
            updatedAt: now,
          })
          .where(eq(pharmacies.id, body.id));
      } else {
        await db.insert(pharmacies).values({
          id: ulid(),
          name: String(data.name ?? ""),
          nameEn: String(data.nameEn ?? data.name ?? ""),
          governorate: String(data.governorate ?? "cairo"),
          area: String(data.area ?? ""),
          address: String(data.address ?? ""),
          phone: String(data.phone ?? ""),
          hours: String(data.hours ?? "9:00 AM - 11:00 PM"),
          active: true,
        });
      }
    } else if (body.entity === "adverse_event" && body.id && body.action === "update") {
      await db
        .update(adverseEvents)
        .set({
          status: String(data.status ?? "reviewing"),
          updatedAt: now,
        })
        .where(eq(adverseEvents.id, body.id));
    } else if (body.entity === "admin") {
      if (body.action === "create") {
        const passwordHash = await hashPassword(String(data.password || "ChangeMe!2027"));
        await db.insert(admins).values({
          id: ulid(),
          email: String(data.email ?? "").toLowerCase(),
          name: String(data.name ?? ""),
          passwordHash,
          role: data.role === "owner" ? "owner" : "editor",
          active: true,
        });
      } else if (body.action === "update" && body.id) {
        await db
          .update(admins)
          .set({
            role: data.role === "owner" ? "owner" : "editor",
            active: Boolean(data.active),
            updatedAt: now,
          })
          .where(eq(admins.id, body.id));
      }
    } else {
      return NextResponse.json({ error: "طلب غير مدعوم" }, { status: 400 });
    }

    await writeAuditLog({
      actorAdminId: admin.id,
      entity: body.entity,
      entityId: body.id || "new",
      action: body.action,
      after: data,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    console.error("POST /api/admin/entities error:", err);
    return NextResponse.json({ error: "خطأ في حفظ البيانات" }, { status: 500 });
  }
}
