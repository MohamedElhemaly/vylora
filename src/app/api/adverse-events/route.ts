import { NextResponse } from "next/server";
import { z } from "zod";
import { ulid } from "ulid";
import { db } from "@/db";
import { adverseEvents } from "@/db/schema";
import { nextAdverseEventCode } from "@/lib/audit";
import { EGYPTIAN_MOBILE_REGEX } from "@/lib/constants";

const schema = z.object({
  reporterName: z.string().trim().min(2, "الاسم مطلوب"),
  reporterPhone: z
    .string()
    .trim()
    .regex(EGYPTIAN_MOBILE_REGEX, "أدخل رقم موبايل مصري صحيح"),
  reporterEmail: z.string().trim().email("بريد إلكتروني غير صالح").optional().or(z.literal("")),
  reporterType: z.enum(["patient", "hcp", "pharmacist"]).default("patient"),
  productName: z.string().trim().min(2, "اسم المنتج مطلوب"),
  batchNo: z.string().trim().optional().default(""),
  severity: z.enum(["mild", "moderate", "severe", "quality"]).default("mild"),
  description: z.string().trim().min(10, "يرجى كتابة وصف واضح للبلاغ"),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            Object.values(parsed.error.flatten().fieldErrors).flat()[0] ||
            "يرجى مراجعة بيانات البلاغ",
        },
        { status: 400 }
      );
    }

    const refCode = await nextAdverseEventCode();
    await db.insert(adverseEvents).values({
      id: ulid(),
      refCode,
      ...parsed.data,
      reporterEmail: parsed.data.reporterEmail || "",
      status: "open",
    });

    return NextResponse.json(
      {
        refCode,
        message: "تم تسجيل البلاغ وإرساله إلى مسؤول اليقظة الدوائية بنجاح.",
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/adverse-events error:", err);
    return NextResponse.json(
      { error: "تعذر إرسال البلاغ حاليًا" },
      { status: 500 }
    );
  }
}
