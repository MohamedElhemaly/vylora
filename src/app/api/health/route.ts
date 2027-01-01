import { NextResponse } from "next/server";
import { getClient } from "@/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const url = process.env.DATABASE_URL?.trim() || "";
  const urlScheme = url ? url.split(":")[0] : "missing";
  const hasAuthToken = Boolean(process.env.DATABASE_AUTH_TOKEN?.trim());

  try {
    const res = await getClient().execute("SELECT count(*) as cnt FROM categories");
    const count = Number(res.rows[0]?.cnt ?? 0);
    return NextResponse.json({
      ok: true,
      urlScheme,
      hasAuthToken,
      categoriesCount: count,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown database error";
    return NextResponse.json(
      {
        ok: false,
        urlScheme,
        hasAuthToken,
        error: message,
      },
      { status: 500 }
    );
  }
}
