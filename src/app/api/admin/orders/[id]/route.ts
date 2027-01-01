import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { ulid } from "ulid";
import { db } from "@/db";
import { orders, orderEvents } from "@/db/schema";
import { requireAdmin, AuthError } from "@/lib/auth";
import { ORDER_STATUS_TRANSITIONS } from "@/lib/constants";
import { writeAuditLog } from "@/lib/audit";

const patchSchema = z.object({
  status: z
    .enum([
      "new",
      "confirmed",
      "packed",
      "shipped",
      "delivered",
      "returned",
      "cancelled",
    ])
    .optional(),
  note: z.string().optional(),
  internalNote: z.string().optional(),
});

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireAdmin(["owner", "editor"]);
    const { id } = await params;
    const [existing] = await db
      .select()
      .from(orders)
      .where(eq(orders.id, id))
      .limit(1);

    if (!existing) {
      return NextResponse.json({ error: "الطلب غير موجود" }, { status: 404 });
    }

    const body = await req.json();
    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "بيانات غير صالحة" }, { status: 400 });
    }

    const updates: Partial<typeof orders.$inferInsert> = {
      updatedAt: new Date(),
    };
    if (parsed.data.internalNote !== undefined) {
      updates.internalNote = parsed.data.internalNote;
    }

    if (parsed.data.status && parsed.data.status !== existing.status) {
      const allowed = ORDER_STATUS_TRANSITIONS[existing.status] || [];
      if (!allowed.includes(parsed.data.status)) {
        return NextResponse.json(
          {
            error: `لا يمكن الانتقال من حالة "${existing.status}" إلى "${parsed.data.status}"`,
          },
          { status: 422 }
        );
      }
      updates.status = parsed.data.status;
      if (parsed.data.status === "confirmed") updates.confirmedAt = new Date();
      if (parsed.data.status === "delivered") updates.deliveredAt = new Date();

      await db.insert(orderEvents).values({
        id: ulid(),
        orderId: id,
        status: parsed.data.status,
        note: parsed.data.note || "",
        actorAdminId: admin.id,
      });
    }

    await db.update(orders).set(updates).where(eq(orders.id, id));
    await writeAuditLog({
      actorAdminId: admin.id,
      entity: "order",
      entityId: id,
      action: "update",
      before: { status: existing.status, internalNote: existing.internalNote },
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
