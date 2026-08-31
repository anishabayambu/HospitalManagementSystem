import { InvoiceForm } from "@/components/forms/InvoiceForm";

export default function NewInvoicePage() {
  return (
    <div className="max-w-3xl flex flex-col gap-1">
      <h2 className="font-display text-xl font-semibold text-ink">Create an invoice</h2>
      <p className="text-[13px] text-ink-muted mb-5">An invoice number is assigned automatically on save.</p>
      <InvoiceForm />
    </div>
  );
}
