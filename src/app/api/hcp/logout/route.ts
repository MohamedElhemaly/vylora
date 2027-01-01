import { NextResponse } from "next/server";
import { destroyHcpSession } from "@/lib/auth";

export async function POST() {
  await destroyHcpSession();
  return NextResponse.json({ ok: true });
}
