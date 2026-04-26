import { NextResponse } from "next/server";
import { nhl } from "@/lib/nhl/client";

export const revalidate = 10;

export async function GET() {
  try {
    const data = await nhl.scoreNow();
    return NextResponse.json({ ok: true, data });
  } catch (err) {
    const message = err instanceof Error ? err.message : "unknown error";
    return NextResponse.json({ ok: false, error: message }, { status: 502 });
  }
}
