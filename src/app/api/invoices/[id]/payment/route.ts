import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { canAccess } from "@/lib/auth/rbac";
import { recordPayment } from "@/lib/data/billing";
import { invoicePaymentSchema } from "@/lib/validators";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session || !canAccess(session.role, "billing")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const { id } = await params;
  const body = await req.json().catch(() => null);
  const parsed = invoicePaymentSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid input" }, { status: 400 });
  }
  try {
    const result = await recordPayment(Number(id), parsed.data.amount, parsed.data.paymentMethod);
    return NextResponse.json(result);
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Couldn't record this payment." }, { status: 409 });
  }
}
