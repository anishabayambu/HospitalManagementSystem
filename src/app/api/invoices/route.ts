import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { canAccess } from "@/lib/auth/rbac";
import { listInvoices, createInvoice } from "@/lib/data/billing";
import { invoiceSchema } from "@/lib/validators";

export async function GET(req: Request) {
  const session = await getSession();
  if (!session || !canAccess(session.role, "billing")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const { searchParams } = new URL(req.url);
  const invoices = await listInvoices(searchParams.get("status") || undefined);
  return NextResponse.json({ invoices });
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session || !canAccess(session.role, "billing")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const body = await req.json().catch(() => null);
  const parsed = invoiceSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid input" }, { status: 400 });
  }
  const invoice = await createInvoice(parsed.data);
  return NextResponse.json({ invoice }, { status: 201 });
}
