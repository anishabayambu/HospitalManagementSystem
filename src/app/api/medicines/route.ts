import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { canAccess } from "@/lib/auth/rbac";
import { listMedicines, createMedicine } from "@/lib/data/pharmacy";
import { medicineSchema } from "@/lib/validators";

export async function GET(req: Request) {
  const session = await getSession();
  if (!session || !canAccess(session.role, "pharmacy")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const { searchParams } = new URL(req.url);
  const medicines = await listMedicines(searchParams.get("q") || undefined);
  return NextResponse.json({ medicines });
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session || !canAccess(session.role, "pharmacy")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const body = await req.json().catch(() => null);
  const parsed = medicineSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid input" }, { status: 400 });
  }
  const medicine = await createMedicine(parsed.data);
  return NextResponse.json({ medicine }, { status: 201 });
}
