import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { hcpAccounts } from "@/db/schema";
import { verifyPassword, createHcpSession } from "@/lib/auth";

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "أدخل البريد الإلكتروني وكلمة المرور" },
        { status: 400 }
      );
    }

    const [account] = await db
      .select()
      .from(hcpAccounts)
      .where(eq(hcpAccounts.email, parsed.data.email.toLowerCase()))
      .limit(1);

    if (!account || !account.passwordHash) {
      return NextResponse.json(
        { error: "بيانات الدخول غير صحيحة" },
        { status: 401 }
      );
    }

    const ok = await verifyPassword(account.passwordHash, parsed.data.password);
    if (!ok) {
      return NextResponse.json(
        { error: "بيانات الدخول غير صحيحة" },
        { status: 401 }
      );
    }

    if (account.status !== "approved") {
      return NextResponse.json(
        {
          error:
            account.status === "pending"
              ? "حسابك قيد المراجعة حاليًا ولم يُعتمد بعد."
              : "تم رفض طلب التحقق لهذا الحساب.",
          status: account.status,
        },
        { status: 403 }
      );
    }

    await createHcpSession({
      id: account.id,
      name: account.name,
      licenseNo: account.licenseNo,
      status: account.status,
    });

    return NextResponse.json({ ok: true, name: account.name });
  } catch (err) {
    console.error("POST /api/hcp/login error:", err);
    return NextResponse.json({ error: "خطأ في تسجيل الدخول" }, { status: 500 });
  }
}
