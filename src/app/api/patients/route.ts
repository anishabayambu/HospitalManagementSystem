import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { canAccess } from "@/lib/auth/rbac";
import { listPatients, createPatient } from "@/lib/data/patients";
import { patientSchema } from "@/lib/validators";
import { execute } from "@/lib/db";

export async function GET(req: Request) {
  const session = await getSession();
  if (!session || !canAccess(session.role, "patients")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const { searchParams } = new URL(req.url);
  const search = searchParams.get("q") || undefined;
  const patients = await listPatients(search);
  return NextResponse.json({ patients });
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session || !canAccess(session.role, "patients")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const body = await req.json().catch(() => null);
  const parsed = patientSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid input" }, { status: 400 });
  }
  const patient = await createPatient(parsed.data);
  await execute(
    `INSERT INTO activity_log (user_id, action, entity_type, entity_id, details) VALUES (?, 'CREATE', 'patient', ?, ?)`,
    [session.sub, String(patient.id), `Registered patient ${parsed.data.name} (${patient.mrn})`]
  ).catch(() => {});
  return NextResponse.json({ patient }, { status: 201 });
}
