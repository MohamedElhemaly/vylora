import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { hcpAccounts } from "@/db/schema";
import { requireAdmin, AuthError } from "@/lib/auth";
import { writeAuditLog } from "@/lib/audit";

const patchSchema = z.object({
  status: z.enum(["pending", "approved", "rejected"]),
  note: z.string().optional().default(""),
});

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireAdmin(["owner", "editor"]);
    const { id } = await params;
    const body = await req.json();
    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "بيانات غير صالحة" }, { status: 400 });
    }

    const [existing] = await db
      .select()
      .from(hcpAccounts)
      .where(eq(hcpAccounts.id, id))
      .limit(1);
    if (!existing) {
      return NextResponse.json({ error: "الحساب غير موجود" }, { status: 404 });
    }

    await db
      .update(hcpAccounts)
      .set({
        status: parsed.data.status,
        note: parsed.data.note,
        reviewedBy: admin.id,
        reviewedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(hcpAccounts.id, id));

    await writeAuditLog({
      actorAdminId: admin.id,
      entity: "hcp_account",
      entityId: id,
      action: parsed.data.status,
      before: { status: existing.status },
      after: parsed.data,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json({ error: "خطأ في التحديث" }, { status: 500 });
  }
}
