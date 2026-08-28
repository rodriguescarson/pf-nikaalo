import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { COOKIE_OPTS } from "@/lib/session";
export const dynamic = "force-dynamic";
export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as { code?: string };
  const expected = process.env.PFN_ADMIN_CODE ?? "admin";
  if (body.code !== expected) return NextResponse.json({ error: "bad_code" }, { status: 401 });
  (await cookies()).set("pfn_admin", "1", COOKIE_OPTS);
  return NextResponse.json({ ok: true });
}
