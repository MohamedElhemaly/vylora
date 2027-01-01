import { NextResponse } from "next/server";
import { requireAdmin, AuthError } from "@/lib/auth";
import { processAndStoreImage } from "@/lib/images";

export async function POST(req: Request) {
  try {
    await requireAdmin(["owner", "editor"]);
    const formData = await req.formData();
    const file = formData.get("file");
    if (!file || typeof file === "string") {
      return NextResponse.json({ error: "اختر صورة للرفع" }, { status: 400 });
    }
    const allowed = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    if (!allowed.includes(file.type)) {
      return NextResponse.json(
        { error: "نوع الملف غير مدعوم. استخدم JPG أو PNG أو WebP." },
        { status: 400 }
      );
    }
    const buf = Buffer.from(await file.arrayBuffer());
    const stored = await processAndStoreImage(buf, file.name);
    return NextResponse.json(stored, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "فشل رفع الصورة" },
      { status: 400 }
    );
  }
}
