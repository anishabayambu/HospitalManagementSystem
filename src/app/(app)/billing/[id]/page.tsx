import { notFound } from "next/navigation";
import Link from "next/link";
import { getInvoice } from "@/lib/data/billing";
import { Card } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/Badge";
import { RecordPaymentForm } from "@/components/forms/RecordPaymentForm";
import { formatCurrency, formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function InvoiceDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const invoice = await getInvoice(Number(id));
  if (!invoice) notFound();

  const balance = Number(invoice.total_amount) - Number(invoice.amount_paid);
  const settled = invoice.status === "PAID" || invoice.status === "CANCELLED";

  return (
    <div className="flex flex-col gap-6 max-w-3xl">
      <div className="flex items-start justify-between">
        <div>
          <p className="font-mono text-[13px] text-ink-muted">{invoice.invoice_number}</p>
          <h2 className="font-display text-xl font-semibold text-ink mt-0.5">
            <Link href={`/patients/${invoice.patient_id}`} className="hover:text-primary">{invoice.patient_name}</Link>
          </h2>
          <p className="text-[12.5px] text-ink-faint font-mono">{invoice.mrn}</p>
        </div>
        <StatusBadge status={invoice.status} />
      </div>

      <Card>
        <div className="p-5 border-b border-line-soft grid grid-cols-2 sm:grid-cols-4 gap-4 text-[13px]">
          <div>
            <p className="text-ink-faint text-[11.5px] uppercase font-semibold tracking-wide mb-1">Issued</p>
            <p>{formatDate(invoice.issue_date)}</p>
          </div>
          <div>
            <p className="text-ink-faint text-[11.5px] uppercase font-semibold tracking-wide mb-1">Due</p>
            <p>{invoice.due_date ? formatDate(invoice.due_date) : "—"}</p>
          </div>
          <div>
            <p className="text-ink-faint text-[11.5px] uppercase font-semibold tracking-wide mb-1">Payment method</p>
            <p>{invoice.payment_method || "—"}</p>
          </div>
          <div>
            <p className="text-ink-faint text-[11.5px] uppercase font-semibold tracking-wide mb-1">Contact</p>
            <p>{invoice.phone}</p>
          </div>
        </div>

        <div className="p-5">
          <table className="w-full text-[13.5px]">
            <thead>
              <tr className="text-left text-[11.5px] uppercase tracking-wide text-ink-faint">
                <th className="pb-2 font-semibold">Description</th>
                <th className="pb-2 font-semibold text-right">Qty</th>
                <th className="pb-2 font-semibold text-right">Unit price</th>
                <th className="pb-2 font-semibold text-right">Amount</th>
              </tr>
            </thead>
            <tbody>
              {invoice.items.map((it: any) => (
                <tr key={it.id} className="border-t border-line-soft">
                  <td className="py-2.5">{it.description} <span className="text-ink-faint text-[11.5px]">· {it.category.replaceAll("_", " ")}</span></td>
                  <td className="py-2.5 text-right font-mono">{it.quantity}</td>
                  <td className="py-2.5 text-right font-mono">{formatCurrency(it.unit_price)}</td>
                  <td className="py-2.5 text-right font-mono">{formatCurrency(it.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="mt-4 pt-4 border-t border-line-soft flex flex-col items-end gap-1 text-[13.5px]">
            <div className="flex justify-between w-56"><span className="text-ink-muted">Subtotal</span><span className="font-mono">{formatCurrency(invoice.subtotal)}</span></div>
            <div className="flex justify-between w-56"><span className="text-ink-muted">Tax</span><span className="font-mono">{formatCurrency(invoice.tax_amount)}</span></div>
            <div className="flex justify-between w-56"><span className="text-ink-muted">Discount</span><span className="font-mono">−{formatCurrency(invoice.discount_amount)}</span></div>
            <div className="flex justify-between w-56 font-semibold text-[15px] pt-1 border-t border-line-soft"><span>Total</span><span className="font-mono">{formatCurrency(invoice.total_amount)}</span></div>
            <div className="flex justify-between w-56 text-success"><span>Paid</span><span className="font-mono">{formatCurrency(invoice.amount_paid)}</span></div>
            <div className="flex justify-between w-56 font-semibold text-urgent"><span>Balance due</span><span className="font-mono">{formatCurrency(balance)}</span></div>
          </div>
        </div>
      </Card>

      {!settled && balance > 0 && (
        <Card className="p-5">
          <h3 className="font-display font-semibold text-[15px] mb-3">Record a payment</h3>
          <RecordPaymentForm invoiceId={invoice.id} balanceDue={balance} />
        </Card>
      )}
    </div>
  );
}
