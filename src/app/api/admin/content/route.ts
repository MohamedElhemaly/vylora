import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { contentBlocks } from "@/db/schema";
import { requireAdmin, AuthError } from "@/lib/auth";
import { writeAuditLog } from "@/lib/audit";

const patchSchema = z.object({
  id: z.string().min(1),
  valueAr: z.string(),
  valueEn: z.string(),
});

export async function PATCH(req: Request) {
  try {
    const admin = await requireAdmin(["owner", "editor"]);
    const body = await req.json();
    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "بيانات غير صالحة" }, { status: 400 });
    }

    const [existing] = await db
      .select()
      .from(contentBlocks)
      .where(eq(contentBlocks.id, parsed.data.id))
      .limit(1);
    if (!existing) {
      return NextResponse.json({ error: "الكتلة غير موجودة" }, { status: 404 });
    }

    await db
      .update(contentBlocks)
      .set({
        valueAr: parsed.data.valueAr,
        valueEn: parsed.data.valueEn,
        updatedAt: new Date(),
      })
      .where(eq(contentBlocks.id, parsed.data.id));

    await writeAuditLog({
      actorAdminId: admin.id,
      entity: "content_block",
      entityId: existing.key,
      action: "update",
      before: { valueAr: existing.valueAr, valueEn: existing.valueEn },
      after: { valueAr: parsed.data.valueAr, valueEn: parsed.data.valueEn },
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json({ error: "خطأ في الحفظ" }, { status: 500 });
  }
}
