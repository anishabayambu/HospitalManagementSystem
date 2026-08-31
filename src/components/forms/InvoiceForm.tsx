"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import { Input, Select, Label, FormGroup } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { formatCurrency } from "@/lib/utils";

interface LineItem {
  description: string;
  category: string;
  quantity: string;
  unitPrice: string;
}

const CATEGORIES = ["CONSULTATION", "ROOM_CHARGE", "MEDICINE", "LAB_TEST", "PROCEDURE", "OTHER"];

export function InvoiceForm() {
  const router = useRouter();
  const [patients, setPatients] = useState<any[]>([]);
  const [patientId, setPatientId] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [taxRate, setTaxRate] = useState("0.08");
  const [discount, setDiscount] = useState("0");
  const [items, setItems] = useState<LineItem[]>([
    { description: "", category: "CONSULTATION", quantity: "1", unitPrice: "0" },
  ]);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/lookups?kind=patients").then((r) => r.json()).then((d) => setPatients(d.patients || []));
  }, []);

  function updateItem(idx: number, patch: Partial<LineItem>) {
    setItems((arr) => arr.map((it, i) => (i === idx ? { ...it, ...patch } : it)));
  }
  function addItem() {
    setItems((arr) => [...arr, { description: "", category: "OTHER", quantity: "1", unitPrice: "0" }]);
  }
  function removeItem(idx: number) {
    setItems((arr) => arr.filter((_, i) => i !== idx));
  }

  const subtotal = items.reduce((s, it) => s + (Number(it.quantity) || 0) * (Number(it.unitPrice) || 0), 0);
  const taxAmount = subtotal * (Number(taxRate) || 0);
  const total = Math.max(0, subtotal + taxAmount - (Number(discount) || 0));

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    const payload = {
      patientId: Number(patientId),
      dueDate: dueDate || undefined,
      taxRate: Number(taxRate) || 0,
      discountAmount: Number(discount) || 0,
      items: items
        .filter((it) => it.description.trim())
        .map((it) => ({
          description: it.description,
          category: it.category,
          quantity: Number(it.quantity) || 1,
          unitPrice: Number(it.unitPrice) || 0,
        })),
    };
    if (payload.items.length === 0) {
      setError("Add at least one line item.");
      setSaving(false);
      return;
    }
    const res = await fetch("/api/invoices", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Couldn't create this invoice.");
      setSaving(false);
      return;
    }
    router.push(`/billing/${data.invoice.id}`);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      <Card className="p-5">
        <div className="grid sm:grid-cols-3 gap-4">
          <FormGroup className="sm:col-span-2">
            <Label required>Patient</Label>
            <Select required value={patientId} onChange={(e) => setPatientId(e.target.value)}>
              <option value="">Select a patient…</option>
              {patients.map((p) => (
                <option key={p.id} value={p.id}>{p.name} — {p.mrn}</option>
              ))}
            </Select>
          </FormGroup>
          <FormGroup>
            <Label>Due date</Label>
            <Input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
          </FormGroup>
        </div>
      </Card>

      <Card className="p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-display font-semibold text-[15px]">Line items</h3>
          <Button type="button" size="sm" variant="secondary" onClick={addItem}>
            <Plus size={14} /> Add item
          </Button>
        </div>
        <div className="flex flex-col gap-3">
          {items.map((it, idx) => (
            <div key={idx} className="grid grid-cols-12 gap-2 items-end">
              <FormGroup className="col-span-12 sm:col-span-5">
                {idx === 0 && <Label>Description</Label>}
                <Input
                  value={it.description}
                  onChange={(e) => updateItem(idx, { description: e.target.value })}
                  placeholder="e.g. Cardiology consultation"
                />
              </FormGroup>
              <FormGroup className="col-span-6 sm:col-span-3">
                {idx === 0 && <Label>Category</Label>}
                <Select value={it.category} onChange={(e) => updateItem(idx, { category: e.target.value })}>
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c.replaceAll("_", " ")}</option>
                  ))}
                </Select>
              </FormGroup>
              <FormGroup className="col-span-3 sm:col-span-1">
                {idx === 0 && <Label>Qty</Label>}
                <Input type="number" min={1} value={it.quantity} onChange={(e) => updateItem(idx, { quantity: e.target.value })} />
              </FormGroup>
              <FormGroup className="col-span-3 sm:col-span-2">
                {idx === 0 && <Label>Unit price</Label>}
                <Input type="number" min={0} step="0.01" value={it.unitPrice} onChange={(e) => updateItem(idx, { unitPrice: e.target.value })} />
              </FormGroup>
              <button
                type="button"
                onClick={() => removeItem(idx)}
                disabled={items.length === 1}
                className="col-span-12 sm:col-span-1 h-10 flex items-center justify-center text-ink-faint hover:text-urgent disabled:opacity-30"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>

        <div className="mt-5 pt-4 border-t border-line-soft grid sm:grid-cols-3 gap-4">
          <FormGroup>
            <Label>Tax rate</Label>
            <Select value={taxRate} onChange={(e) => setTaxRate(e.target.value)}>
              <option value="0">No tax</option>
              <option value="0.05">5%</option>
              <option value="0.08">8%</option>
              <option value="0.1">10%</option>
            </Select>
          </FormGroup>
          <FormGroup>
            <Label>Discount (flat)</Label>
            <Input type="number" min={0} step="0.01" value={discount} onChange={(e) => setDiscount(e.target.value)} />
          </FormGroup>
          <div className="flex flex-col justify-end text-right">
            <p className="text-[12.5px] text-ink-muted">Subtotal {formatCurrency(subtotal)} + tax {formatCurrency(taxAmount)}</p>
            <p className="font-mono text-xl font-semibold text-ink">{formatCurrency(total)}</p>
          </div>
        </div>
      </Card>

      {error && <p className="text-[13px] text-urgent bg-urgent-tint px-3 py-2 rounded-lg">{error}</p>}

      <div className="flex gap-3">
        <Button type="submit" disabled={saving}>{saving ? "Creating…" : "Create invoice"}</Button>
        <Button type="button" variant="secondary" onClick={() => router.back()}>Cancel</Button>
      </div>
    </form>
  );
}
