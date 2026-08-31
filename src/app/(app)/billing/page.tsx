import { Plus } from "lucide-react";
import { listInvoices } from "@/lib/data/billing";
import { Card } from "@/components/ui/Card";
import { LinkButton } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/Badge";
import { Table, THead, Th, Td, Tr, EmptyState } from "@/components/ui/Table";
import { formatCurrency, formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

const STATUS_OPTIONS = ["PENDING", "PARTIALLY_PAID", "PAID", "OVERDUE", "CANCELLED"];

export default async function BillingPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;
  const invoices = await listInvoices(status);
  const outstanding = invoices
    .filter((i: any) => ["PENDING", "PARTIALLY_PAID", "OVERDUE"].includes(i.status))
    .reduce((sum: number, i: any) => sum + (Number(i.total_amount) - Number(i.amount_paid)), 0);

  return (
    <div className="flex flex-col gap-5">
      <div className="grid sm:grid-cols-3 gap-4">
        <Card className="p-4">
          <p className="text-[12px] text-ink-muted">Total invoices</p>
          <p className="font-display text-xl font-semibold mt-1">{invoices.length}</p>
        </Card>
        <Card className="p-4">
          <p className="text-[12px] text-ink-muted">Outstanding balance</p>
          <p className="font-display text-xl font-semibold mt-1 text-urgent">{formatCurrency(outstanding)}</p>
        </Card>
        <Card className="p-4">
          <p className="text-[12px] text-ink-muted">Paid in full</p>
          <p className="font-display text-xl font-semibold mt-1 text-success">
            {invoices.filter((i: any) => i.status === "PAID").length}
          </p>
        </Card>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
        <form className="flex gap-2">
          <select
            name="status"
            defaultValue={status || ""}
            className="h-10 rounded-lg border border-line bg-white px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
          >
            <option value="">All statuses</option>
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>{s.replaceAll("_", " ")}</option>
            ))}
          </select>
          <button type="submit" className="h-10 px-3 rounded-lg border border-line text-sm text-ink-muted hover:bg-line-soft">
            Filter
          </button>
        </form>
        <LinkButton href="/billing/new"><Plus size={16} /> New invoice</LinkButton>
      </div>

      <Card>
        {invoices.length === 0 ? (
          <EmptyState title="No invoices found" action={<LinkButton href="/billing/new"><Plus size={16} /> New invoice</LinkButton>} />
        ) : (
          <Table>
            <THead>
              <Th>Invoice</Th><Th>Patient</Th><Th>Issued</Th><Th>Due</Th><Th>Total</Th><Th>Balance</Th><Th>Status</Th>
            </THead>
            <tbody>
              {invoices.map((inv: any) => (
                <Tr key={inv.id}>
                  <Td>
                    <a href={`/billing/${inv.id}`} className="font-mono text-[12.5px] text-primary hover:underline">{inv.invoice_number}</a>
                  </Td>
                  <Td>
                    <p className="font-medium text-[13.5px]">{inv.patient_name}</p>
                    <p className="text-[11.5px] text-ink-faint font-mono">{inv.mrn}</p>
                  </Td>
                  <Td className="whitespace-nowrap text-ink-muted">{formatDate(inv.issue_date)}</Td>
                  <Td className="whitespace-nowrap text-ink-muted">{inv.due_date ? formatDate(inv.due_date) : "—"}</Td>
                  <Td className="font-mono">{formatCurrency(inv.total_amount)}</Td>
                  <Td className="font-mono text-ink-muted">{formatCurrency(Number(inv.total_amount) - Number(inv.amount_paid))}</Td>
                  <Td><StatusBadge status={inv.status} /></Td>
                </Tr>
              ))}
            </tbody>
          </Table>
        )}
      </Card>
    </div>
  );
}
