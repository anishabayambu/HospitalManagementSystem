"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Input, Select, Textarea, Label, FormGroup } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { formatCurrency } from "@/lib/utils";

export function AdmissionForm() {
  const router = useRouter();
  const [patients, setPatients] = useState<any[]>([]);
  const [doctors, setDoctors] = useState<any[]>([]);
  const [beds, setBeds] = useState<any[]>([]);
  const [patientId, setPatientId] = useState("");
  const [doctorId, setDoctorId] = useState("");
  const [bedId, setBedId] = useState("");
  const [diagnosis, setDiagnosis] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/lookups?kind=patients").then((r) => r.json()).then((d) => setPatients(d.patients || []));
    fetch("/api/lookups?kind=doctors").then((r) => r.json()).then((d) => setDoctors(d.doctors || []));
    fetch("/api/lookups?kind=beds-available").then((r) => r.json()).then((d) => setBeds(d.beds || []));
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    const res = await fetch("/api/admissions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        patientId: Number(patientId),
        doctorId: Number(doctorId),
        bedId: Number(bedId),
        diagnosis,
        notes,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Couldn't admit this patient.");
      setSaving(false);
      return;
    }
    router.push("/admissions");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      <Card className="p-5">
        <div className="grid sm:grid-cols-2 gap-4">
          <FormGroup>
            <Label required>Patient</Label>
            <Select required value={patientId} onChange={(e) => setPatientId(e.target.value)}>
              <option value="">Select a patient…</option>
              {patients.map((p) => (
                <option key={p.id} value={p.id}>{p.name} — {p.mrn}</option>
              ))}
            </Select>
          </FormGroup>
          <FormGroup>
            <Label required>Attending doctor</Label>
            <Select required value={doctorId} onChange={(e) => setDoctorId(e.target.value)}>
              <option value="">Select a doctor…</option>
              {doctors.map((d) => (
                <option key={d.id} value={d.id}>{d.name} — {d.specialization}</option>
              ))}
            </Select>
          </FormGroup>
          <FormGroup className="sm:col-span-2">
            <Label required>Bed</Label>
            <Select required value={bedId} onChange={(e) => setBedId(e.target.value)}>
              <option value="">Select an available bed…</option>
              {beds.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.ward_name} — {b.bed_number} ({b.ward_type}) · {formatCurrency(b.daily_rate)}/day
                </option>
              ))}
            </Select>
            {beds.length === 0 && (
              <p className="text-[12.5px] text-warn mt-1.5">No beds are currently available.</p>
            )}
          </FormGroup>
          <FormGroup className="sm:col-span-2">
            <Label required>Diagnosis</Label>
            <Input required value={diagnosis} onChange={(e) => setDiagnosis(e.target.value)} placeholder="e.g. Acute appendicitis" />
          </FormGroup>
          <FormGroup className="sm:col-span-2">
            <Label>Notes</Label>
            <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} />
          </FormGroup>
        </div>
      </Card>

      {error && <p className="text-[13px] text-urgent bg-urgent-tint px-3 py-2 rounded-lg">{error}</p>}

      <div className="flex gap-3">
        <Button type="submit" disabled={saving || beds.length === 0}>
          {saving ? "Admitting…" : "Admit patient"}
        </Button>
        <Button type="button" variant="secondary" onClick={() => router.back()}>Cancel</Button>
      </div>
    </form>
  );
}
