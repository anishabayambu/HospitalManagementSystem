"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Input, Select, Textarea, Label, FormGroup } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

export interface PatientFormValues {
  name: string;
  dateOfBirth: string;
  gender: string;
  bloodGroup: string;
  phone: string;
  email: string;
  address: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
  allergies: string;
  chronicConditions: string;
}

const BLANK: PatientFormValues = {
  name: "",
  dateOfBirth: "",
  gender: "MALE",
  bloodGroup: "UNKNOWN",
  phone: "",
  email: "",
  address: "",
  emergencyContactName: "",
  emergencyContactPhone: "",
  allergies: "",
  chronicConditions: "",
};

export function PatientForm({
  patientId,
  initial,
}: {
  patientId?: number;
  initial?: Partial<PatientFormValues>;
}) {
  const router = useRouter();
  const [values, setValues] = useState<PatientFormValues>({ ...BLANK, ...initial });
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  function set<K extends keyof PatientFormValues>(key: K, value: PatientFormValues[K]) {
    setValues((v) => ({ ...v, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    const url = patientId ? `/api/patients/${patientId}` : "/api/patients";
    const method = patientId ? "PUT" : "POST";
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Couldn't save this patient.");
      setSaving(false);
      return;
    }
    router.push(patientId ? `/patients/${patientId}` : `/patients/${data.patient.id}`);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      <Card className="p-5">
        <h3 className="font-display font-semibold text-[15px] mb-4">Identity</h3>
        <div className="grid sm:grid-cols-2 gap-4">
          <FormGroup>
            <Label required>Full name</Label>
            <Input required value={values.name} onChange={(e) => set("name", e.target.value)} />
          </FormGroup>
          <FormGroup>
            <Label required>Date of birth</Label>
            <Input
              type="date"
              required
              value={values.dateOfBirth}
              onChange={(e) => set("dateOfBirth", e.target.value)}
            />
          </FormGroup>
          <FormGroup>
            <Label required>Gender</Label>
            <Select value={values.gender} onChange={(e) => set("gender", e.target.value)}>
              <option value="MALE">Male</option>
              <option value="FEMALE">Female</option>
              <option value="OTHER">Other</option>
            </Select>
          </FormGroup>
          <FormGroup>
            <Label>Blood group</Label>
            <Select value={values.bloodGroup} onChange={(e) => set("bloodGroup", e.target.value)}>
              {["UNKNOWN", "A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((b) => (
                <option key={b} value={b}>{b === "UNKNOWN" ? "Unknown" : b}</option>
              ))}
            </Select>
          </FormGroup>
        </div>
      </Card>

      <Card className="p-5">
        <h3 className="font-display font-semibold text-[15px] mb-4">Contact</h3>
        <div className="grid sm:grid-cols-2 gap-4">
          <FormGroup>
            <Label required>Phone</Label>
            <Input required value={values.phone} onChange={(e) => set("phone", e.target.value)} />
          </FormGroup>
          <FormGroup>
            <Label>Email</Label>
            <Input type="email" value={values.email} onChange={(e) => set("email", e.target.value)} />
          </FormGroup>
          <FormGroup className="sm:col-span-2">
            <Label>Address</Label>
            <Input value={values.address} onChange={(e) => set("address", e.target.value)} />
          </FormGroup>
          <FormGroup>
            <Label>Emergency contact name</Label>
            <Input
              value={values.emergencyContactName}
              onChange={(e) => set("emergencyContactName", e.target.value)}
            />
          </FormGroup>
          <FormGroup>
            <Label>Emergency contact phone</Label>
            <Input
              value={values.emergencyContactPhone}
              onChange={(e) => set("emergencyContactPhone", e.target.value)}
            />
          </FormGroup>
        </div>
      </Card>

      <Card className="p-5">
        <h3 className="font-display font-semibold text-[15px] mb-4">Clinical notes</h3>
        <div className="grid sm:grid-cols-2 gap-4">
          <FormGroup>
            <Label>Known allergies</Label>
            <Textarea
              value={values.allergies}
              onChange={(e) => set("allergies", e.target.value)}
              placeholder="e.g. Penicillin, Latex"
            />
          </FormGroup>
          <FormGroup>
            <Label>Chronic conditions</Label>
            <Textarea
              value={values.chronicConditions}
              onChange={(e) => set("chronicConditions", e.target.value)}
              placeholder="e.g. Type 2 Diabetes, Hypertension"
            />
          </FormGroup>
        </div>
      </Card>

      {error && <p className="text-[13px] text-urgent bg-urgent-tint px-3 py-2 rounded-lg">{error}</p>}

      <div className="flex gap-3">
        <Button type="submit" disabled={saving}>
          {saving ? "Saving…" : patientId ? "Save changes" : "Register patient"}
        </Button>
        <Button type="button" variant="secondary" onClick={() => router.back()}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
