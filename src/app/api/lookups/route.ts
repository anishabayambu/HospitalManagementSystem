import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { listPatientOptions, listDoctorOptions } from "@/lib/data/appointments";
import { query } from "@/lib/db";

export async function GET(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const kind = searchParams.get("kind");

  if (kind === "patients") {
    return NextResponse.json({ patients: await listPatientOptions() });
  }
  if (kind === "doctors") {
    return NextResponse.json({ doctors: await listDoctorOptions() });
  }
  if (kind === "beds-available") {
    const beds = await query<any>(
      `SELECT b.id, b.bed_number, b.daily_rate, w.name AS ward_name, w.type AS ward_type
       FROM beds b JOIN wards w ON w.id = b.ward_id
       WHERE b.status = 'AVAILABLE' ORDER BY w.name, b.bed_number`
    );
    return NextResponse.json({ beds });
  }
  if (kind === "medicines") {
    const medicines = await query<any>(
      `SELECT id, sku, name, unit, stock_quantity, unit_price FROM medicines ORDER BY name ASC`
    );
    return NextResponse.json({ medicines });
  }

  return NextResponse.json({ error: "Unknown lookup kind" }, { status: 400 });
}
