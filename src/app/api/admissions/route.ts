import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { canAccess } from "@/lib/auth/rbac";
import { listAdmissions, admitPatient } from "@/lib/data/admissions";
import { admissionSchema } from "@/lib/validators";

export async function GET(req: Request) {
  const session = await getSession();
  if (!session || !canAccess(session.role, "admissions")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const { searchParams } = new URL(req.url);
  const admissions = await listAdmissions(searchParams.get("status") || undefined);
  return NextResponse.json({ admissions });
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session || !canAccess(session.role, "admissions")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const body = await req.json().catch(() => null);
  const parsed = admissionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid input" }, { status: 400 });
  }
  try {
    const admission = await admitPatient(parsed.data);
    return NextResponse.json({ admission }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Couldn't admit this patient." }, { status: 409 });
  }
}
