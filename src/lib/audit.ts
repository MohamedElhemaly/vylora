import { eq, sql } from "drizzle-orm";
import { ulid } from "ulid";
import { db } from "@/db";
import { auditLog, counters } from "@/db/schema";

export async function writeAuditLog(params: {
  actorAdminId?: string | null;
  entity: string;
  entityId: string;
  action: string;
  before?: unknown;
  after?: unknown;
}) {
  await db.insert(auditLog).values({
    id: ulid(),
    actorAdminId: params.actorAdminId ?? null,
    entity: params.entity,
    entityId: params.entityId,
    action: params.action,
    beforeJson: params.before !== undefined ? JSON.stringify(params.before) : null,
    afterJson: params.after !== undefined ? JSON.stringify(params.after) : null,
  });
}

export async function nextCounterValue(
  key: string,
  startAt: number = 1041
): Promise<number> {
  // Upsert atomically in SQLite
  await db
    .insert(counters)
    .values({ key, value: startAt })
    .onConflictDoNothing({ target: counters.key });

  const [updated] = await db
    .update(counters)
    .set({ value: sql`${counters.value} + 1` })
    .where(eq(counters.key, key))
    .returning({ value: counters.value });

  return updated.value;
}

export async function nextOrderCode(): Promise<{
  code: string;
  invoiceNumber: string;
}> {
  const num = await nextCounterValue("order_code", 1041);
  return {
    code: `VY-${num}`,
    invoiceNumber: `INV-${new Date().getFullYear()}-${num}`,
  };
}

export async function nextAdverseEventCode(): Promise<string> {
  const num = await nextCounterValue("adverse_event_code", 1000);
  return `AE-${num}`;
}
