import { NextResponse } from "next/server";
import { db } from "@/db";
import { settings } from "@/db/schema";
import { requireAdmin, AuthError } from "@/lib/auth";
import { writeAuditLog } from "@/lib/audit";

export async function PATCH(req: Request) {
  try {
    const admin = await requireAdmin(["owner"]);
    const body = (await req.json()) as Record<string, unknown>;
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "بيانات غير صالحة" }, { status: 400 });
    }

    for (const [key, value] of Object.entries(body)) {
      const valueJson = JSON.stringify(value);
      await db
        .insert(settings)
        .values({ key, valueJson, updatedAt: new Date() })
        .onConflictDoUpdate({
          target: settings.key,
          set: { valueJson, updatedAt: new Date() },
        });
    }

    await writeAuditLog({
      actorAdminId: admin.id,
      entity: "settings",
      entityId: "global",
      action: "update",
      after: body,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json({ error: "خطأ في حفظ الإعدادات" }, { status: 500 });
  }
}
