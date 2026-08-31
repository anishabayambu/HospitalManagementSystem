import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { getAdmission } from "@/lib/data/admissions";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const admission = await getAdmission(Number(id));
  if (!admission) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ admission });
}
