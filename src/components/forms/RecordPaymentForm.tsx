"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Input, Select, Label, FormGroup } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";

export function RecordPaymentForm({ invoiceId, balanceDue }: { invoiceId: number; balanceDue: number }) {
  const router = useRouter();
  const [amount, setAmount] = useState(balanceDue.toFixed(2));
  const [method, setMethod] = useState("CASH");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    const res = await fetch(`/api/invoices/${invoiceId}/payment`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ amount: Number(amount), paymentMethod: method }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Couldn't record this payment.");
      setSaving(false);
      return;
    }
    router.refresh();
    setSaving(false);
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <div className="grid grid-cols-2 gap-3">
        <FormGroup>
          <Label>Amount</Label>
          <Input type="number" min={0.01} step="0.01" max={balanceDue} value={amount} onChange={(e) => setAmount(e.target.value)} />
        </FormGroup>
        <FormGroup>
          <Label>Method</Label>
          <Select value={method} onChange={(e) => setMethod(e.target.value)}>
            <option value="CASH">Cash</option>
            <option value="CARD">Card</option>
            <option value="BANK_TRANSFER">Bank transfer</option>
            <option value="INSURANCE">Insurance</option>
            <option value="ONLINE">Online</option>
          </Select>
        </FormGroup>
      </div>
      {error && <p className="text-[13px] text-urgent">{error}</p>}
      <Button type="submit" size="sm" disabled={saving}>{saving ? "Recording…" : "Record payment"}</Button>
    </form>
  );
}
