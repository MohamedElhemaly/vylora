import { NextResponse } from "next/server";
import { z } from "zod";
import { ulid } from "ulid";
import { db } from "@/db";
import { hcpAccounts } from "@/db/schema";
import { hashPassword } from "@/lib/auth";
import { storeDocumentFile } from "@/lib/images";

const schema = z.object({
  name: z.string().trim().min(3),
  email: z.string().trim().email(),
  password: z.string().min(8),
  licenseNo: z.string().trim().min(3),
  syndicate: z.string().trim().min(2),
  specialty: z.string().trim().min(2),
  workplace: z.string().trim().min(2),
});

export async function POST(req: Request) {
  try {
    const contentType = req.headers.get("content-type") || "";
    let payload: Record<string, string> = {};
    let documentFileId: string | null = null;

    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      for (const [k, v] of formData.entries()) {
        if (typeof v === "string") payload[k] = v;
      }
      const doc = formData.get("document");
      if (doc && typeof doc !== "string" && doc.size > 0) {
        const buf = Buffer.from(await doc.arrayBuffer());
        const saved = await storeDocumentFile(buf, doc.name, doc.type || "application/octet-stream");
        documentFileId = saved.id;
      }
    } else {
      payload = await req.json();
    }

    const parsed = schema.safeParse(payload);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "يرجى استيفاء جميع البيانات المطلوبة وكلمة مرور من ٨ أحرف على الأقل." },
        { status: 400 }
      );
    }

    const passwordHash = await hashPassword(parsed.data.password);
    const id = ulid();
    await db.insert(hcpAccounts).values({
      id,
      name: parsed.data.name,
      email: parsed.data.email.toLowerCase(),
      passwordHash,
      licenseNo: parsed.data.licenseNo,
      syndicate: parsed.data.syndicate,
      specialty: parsed.data.specialty,
      workplace: parsed.data.workplace,
      documentFileId,
      status: "pending",
      note: "",
    });

    return NextResponse.json(
      {
        id,
        status: "pending",
        message: "تم استلام طلب التحقق من الترخيص وسيُراجع من الفريق المختص.",
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/hcp/register error:", err);
    return NextResponse.json(
      { error: "تعذر إرسال الطلب حاليًا" },
      { status: 500 }
    );
  }
}
