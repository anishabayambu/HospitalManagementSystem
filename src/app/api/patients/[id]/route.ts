import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { canAccess } from "@/lib/auth/rbac";
import { getPatient, updatePatient, deletePatient } from "@/lib/data/patients";
import { patientSchema } from "@/lib/validators";
import { execute } from "@/lib/db";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session || !canAccess(session.role, "patients")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const { id } = await params;
  const patient = await getPatient(Number(id));
  if (!patient) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ patient });
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session || !canAccess(session.role, "patients")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const { id } = await params;
  const body = await req.json().catch(() => null);
  const parsed = patientSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid input" }, { status: 400 });
  }
  await updatePatient(Number(id), parsed.data);
  await execute(
    `INSERT INTO activity_log (user_id, action, entity_type, entity_id, details) VALUES (?, 'UPDATE', 'patient', ?, ?)`,
    [session.sub, id, `Updated patient record`]
  ).catch(() => {});
  return NextResponse.json({ ok: true });
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Only administrators can delete patients." }, { status: 403 });
  }
  const { id } = await params;
  await deletePatient(Number(id));
  return NextResponse.json({ ok: true });
}
