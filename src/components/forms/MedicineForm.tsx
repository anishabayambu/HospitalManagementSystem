"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Input, Label, FormGroup } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

export interface MedicineFormValues {
  name: string;
  category: string;
  manufacturer: string;
  unit: string;
  stockQuantity: string;
  reorderLevel: string;
  unitPrice: string;
  expiryDate: string;
}

const BLANK: MedicineFormValues = {
  name: "",
  category: "",
  manufacturer: "",
  unit: "tablet",
  stockQuantity: "0",
  reorderLevel: "20",
  unitPrice: "0",
  expiryDate: "",
};

export function MedicineForm({ medicineId, initial }: { medicineId?: number; initial?: Partial<MedicineFormValues> }) {
  const router = useRouter();
  const [values, setValues] = useState<MedicineFormValues>({ ...BLANK, ...initial });
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  function set<K extends keyof MedicineFormValues>(key: K, value: MedicineFormValues[K]) {
    setValues((v) => ({ ...v, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    const payload = {
      name: values.name,
      category: values.category,
      manufacturer: values.manufacturer,
      unit: values.unit,
      stockQuantity: Number(values.stockQuantity) || 0,
      reorderLevel: Number(values.reorderLevel) || 0,
      unitPrice: Number(values.unitPrice) || 0,
      expiryDate: values.expiryDate || undefined,
    };
    const url = medicineId ? `/api/medicines/${medicineId}` : "/api/medicines";
    const res = await fetch(url, {
      method: medicineId ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Couldn't save this medicine.");
      setSaving(false);
      return;
    }
    router.push("/pharmacy");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      <Card className="p-5">
        <div className="grid sm:grid-cols-2 gap-4">
          <FormGroup>
            <Label required>Name</Label>
            <Input required value={values.name} onChange={(e) => set("name", e.target.value)} placeholder="Amoxicillin 500mg" />
          </FormGroup>
          <FormGroup>
            <Label required>Category</Label>
            <Input required value={values.category} onChange={(e) => set("category", e.target.value)} placeholder="Antibiotic" />
          </FormGroup>
          <FormGroup>
            <Label>Manufacturer</Label>
            <Input value={values.manufacturer} onChange={(e) => set("manufacturer", e.target.value)} />
          </FormGroup>
          <FormGroup>
            <Label>Unit</Label>
            <Input value={values.unit} onChange={(e) => set("unit", e.target.value)} placeholder="tablet, capsule, vial…" />
          </FormGroup>
          <FormGroup>
            <Label>Stock quantity</Label>
            <Input type="number" min={0} value={values.stockQuantity} onChange={(e) => set("stockQuantity", e.target.value)} />
          </FormGroup>
          <FormGroup>
            <Label>Reorder level</Label>
            <Input type="number" min={0} value={values.reorderLevel} onChange={(e) => set("reorderLevel", e.target.value)} />
          </FormGroup>
          <FormGroup>
            <Label>Unit price (USD)</Label>
            <Input type="number" min={0} step="0.01" value={values.unitPrice} onChange={(e) => set("unitPrice", e.target.value)} />
          </FormGroup>
          <FormGroup>
            <Label>Expiry date</Label>
            <Input type="date" value={values.expiryDate} onChange={(e) => set("expiryDate", e.target.value)} />
          </FormGroup>
        </div>
      </Card>

      {error && <p className="text-[13px] text-urgent bg-urgent-tint px-3 py-2 rounded-lg">{error}</p>}

      <div className="flex gap-3">
        <Button type="submit" disabled={saving}>{saving ? "Saving…" : medicineId ? "Save changes" : "Add medicine"}</Button>
        <Button type="button" variant="secondary" onClick={() => router.back()}>Cancel</Button>
      </div>
    </form>
  );
}
