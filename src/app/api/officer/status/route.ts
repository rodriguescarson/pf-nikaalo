import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { setClaimStatus } from "@/lib/supabase";
export const dynamic = "force-dynamic";
const STAGES = ["RECEIVED_FIELD_OFFICE", "UNDER_PROCESS", "APPROVED", "SETTLED", "REJECTED"];
export async function POST(req: Request) {
  const jar = await cookies();
  if (jar.get("pfn_officer")?.value !== "1" && jar.get("pfn_admin")?.value !== "1") return NextResponse.json({ error: "unauth" }, { status: 401 });
  const body = (await req.json().catch(() => ({}))) as { id?: string; status?: string; note?: string };
  if (typeof body.id !== "string" || !body.status || !STAGES.includes(body.status)) return NextResponse.json({ error: "bad" }, { status: 400 });
  const ok = await setClaimStatus(body.id, body.status, typeof body.note === "string" ? body.note : undefined);
  return NextResponse.json({ ok });
}
