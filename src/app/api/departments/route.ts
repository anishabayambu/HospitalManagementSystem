import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { listDepartments } from "@/lib/data/doctors";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const departments = await listDepartments();
  return NextResponse.json({ departments });
}
