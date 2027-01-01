import sharp from "sharp";
import { ulid } from "ulid";
import { db } from "@/db";
import { files } from "@/db/schema";

const MAX_EDGE = 1600;
const MAX_BYTES = 250 * 1024; // 250 KB

export async function processAndStoreImage(
  buffer: Buffer,
  originalFilename: string
): Promise<{
  id: string;
  mime: string;
  bytes: number;
  width: number;
  height: number;
}> {
  let quality = 82;
  let maxEdge = MAX_EDGE;
  let output: Buffer = buffer;
  let width = 0;
  let height = 0;

  for (let attempt = 0; attempt < 6; attempt++) {
    const result = await sharp(buffer)
      .rotate()
      .resize({
        width: maxEdge,
        height: maxEdge,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality, effort: 4 })
      .toBuffer({ resolveWithObject: true });

    output = result.data;
    width = result.info.width;
    height = result.info.height;

    if (output.byteLength <= MAX_BYTES) break;
    quality = Math.max(40, quality - 12);
    if (attempt >= 2) {
      maxEdge = Math.round(maxEdge * 0.8);
    }
  }

  if (output.byteLength > MAX_BYTES) {
    throw new Error("الصورة أكبر من الحد المسموح (٢٥٠ كيلوبايت بعد الضغط)");
  }

  const id = ulid();
  const safeName = originalFilename.replace(/\.[^/.]+$/, "") + ".webp";
  await db.insert(files).values({
    id,
    filename: safeName,
    mime: "image/webp",
    bytes: output.byteLength,
    width,
    height,
    data: output,
  });

  return {
    id,
    mime: "image/webp",
    bytes: output.byteLength,
    width,
    height,
  };
}

export async function storeDocumentFile(
  buffer: Buffer,
  filename: string,
  mime: string
): Promise<{ id: string; bytes: number }> {
  const MAX_DOC_BYTES = 2 * 1024 * 1024; // 2 MB for HCP license documents
  if (buffer.byteLength > MAX_DOC_BYTES) {
    throw new Error("حجم الملف أكبر من ٢ ميجابايت");
  }
  const id = ulid();
  await db.insert(files).values({
    id,
    filename,
    mime,
    bytes: buffer.byteLength,
    width: 0,
    height: 0,
    data: buffer,
  });
  return { id, bytes: buffer.byteLength };
}
