import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { canAccess } from "@/lib/auth/rbac";
import { listAppointments, createAppointment } from "@/lib/data/appointments";
import { appointmentSchema } from "@/lib/validators";
import { queryOne } from "@/lib/db";

export async function GET(req: Request) {
  const session = await getSession();
  if (!session || !canAccess(session.role, "appointments")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const { searchParams } = new URL(req.url);
  const appointments = await listAppointments({
    date: searchParams.get("date") || undefined,
    status: searchParams.get("status") || undefined,
    doctorId: searchParams.get("doctorId") || undefined,
  });
  return NextResponse.json({ appointments });
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session || !canAccess(session.role, "appointments")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const body = await req.json().catch(() => null);
  const parsed = appointmentSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid input" }, { status: 400 });
  }

  // Prevent double-booking the same doctor at the same date/time.
  const clash = await queryOne<any>(
    `SELECT id FROM appointments WHERE doctor_id = ? AND appointment_date = ? AND appointment_time = ? AND status NOT IN ('CANCELLED','NO_SHOW')`,
    [parsed.data.doctorId, parsed.data.appointmentDate, parsed.data.appointmentTime]
  );
  if (clash) {
    return NextResponse.json(
      { error: "This doctor already has an appointment at that date and time." },
      { status: 409 }
    );
  }

  const appointment = await createAppointment(parsed.data);
  return NextResponse.json({ appointment }, { status: 201 });
}
