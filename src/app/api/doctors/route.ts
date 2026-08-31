import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { canAccess } from "@/lib/auth/rbac";
import { listDoctors, createDoctor } from "@/lib/data/doctors";
import { doctorSchema } from "@/lib/validators";

export async function GET(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { searchParams } = new URL(req.url);
  const search = searchParams.get("q") || undefined;
  const doctors = await listDoctors(search);
  return NextResponse.json({ doctors });
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session || !canAccess(session.role, "doctors")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const body = await req.json().catch(() => null);
  const parsed = doctorSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid input" }, { status: 400 });
  }
  const doctor = await createDoctor(parsed.data);
  return NextResponse.json({ doctor }, { status: 201 });
}
