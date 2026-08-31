"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Input, Select, Textarea, Label, FormGroup } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

export interface AppointmentFormValues {
  patientId: string;
  doctorId: string;
  appointmentDate: string;
  appointmentTime: string;
  durationMinutes: string;
  reason: string;
  status: string;
  notes: string;
}

const BLANK: AppointmentFormValues = {
  patientId: "",
  doctorId: "",
  appointmentDate: new Date().toISOString().slice(0, 10),
  appointmentTime: "09:00",
  durationMinutes: "30",
  reason: "",
  status: "SCHEDULED",
  notes: "",
};

export function AppointmentForm({
  appointmentId,
  initial,
}: {
  appointmentId?: number;
  initial?: Partial<AppointmentFormValues>;
}) {
  const router = useRouter();
  const [values, setValues] = useState<AppointmentFormValues>({ ...BLANK, ...initial });
  const [patients, setPatients] = useState<any[]>([]);
  const [doctors, setDoctors] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/lookups?kind=patients").then((r) => r.json()).then((d) => setPatients(d.patients || []));
    fetch("/api/lookups?kind=doctors").then((r) => r.json()).then((d) => setDoctors(d.doctors || []));
  }, []);

  function set<K extends keyof AppointmentFormValues>(key: K, value: AppointmentFormValues[K]) {
    setValues((v) => ({ ...v, [key]: value }));
  }

  const selectedDoctor = doctors.find((d) => String(d.id) === values.doctorId);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    const payload = {
      patientId: Number(values.patientId),
      doctorId: Number(values.doctorId),
      departmentId: selectedDoctor?.department_id || null,
      appointmentDate: values.appointmentDate,
      appointmentTime: values.appointmentTime,
      durationMinutes: Number(values.durationMinutes) || 30,
      reason: values.reason,
      status: values.status,
      notes: values.notes,
    };
    const url = appointmentId ? `/api/appointments/${appointmentId}` : "/api/appointments";
    const res = await fetch(url, {
      method: appointmentId ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Couldn't save this appointment.");
      setSaving(false);
      return;
    }
    router.push("/appointments");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      <Card className="p-5">
        <h3 className="font-display font-semibold text-[15px] mb-4">Who & when</h3>
        <div className="grid sm:grid-cols-2 gap-4">
          <FormGroup>
            <Label required>Patient</Label>
            <Select required value={values.patientId} onChange={(e) => set("patientId", e.target.value)}>
              <option value="">Select a patient…</option>
              {patients.map((p) => (
                <option key={p.id} value={p.id}>{p.name} — {p.mrn}</option>
              ))}
            </Select>
          </FormGroup>
          <FormGroup>
            <Label required>Doctor</Label>
            <Select required value={values.doctorId} onChange={(e) => set("doctorId", e.target.value)}>
              <option value="">Select a doctor…</option>
              {doctors.map((d) => (
                <option key={d.id} value={d.id}>{d.name} — {d.specialization}</option>
              ))}
            </Select>
          </FormGroup>
          <FormGroup>
            <Label required>Date</Label>
            <Input type="date" required value={values.appointmentDate} onChange={(e) => set("appointmentDate", e.target.value)} />
          </FormGroup>
          <FormGroup>
            <Label required>Time</Label>
            <Input type="time" required value={values.appointmentTime} onChange={(e) => set("appointmentTime", e.target.value)} />
          </FormGroup>
          <FormGroup>
            <Label>Duration (minutes)</Label>
            <Input type="number" min={5} step={5} value={values.durationMinutes} onChange={(e) => set("durationMinutes", e.target.value)} />
          </FormGroup>
          <FormGroup>
            <Label>Status</Label>
            <Select value={values.status} onChange={(e) => set("status", e.target.value)}>
              <option value="SCHEDULED">Scheduled</option>
              <option value="CONFIRMED">Confirmed</option>
              <option value="COMPLETED">Completed</option>
              <option value="CANCELLED">Cancelled</option>
              <option value="NO_SHOW">No-show</option>
            </Select>
          </FormGroup>
        </div>
      </Card>

      <Card className="p-5">
        <h3 className="font-display font-semibold text-[15px] mb-4">Visit details</h3>
        <div className="flex flex-col gap-4">
          <FormGroup>
            <Label>Reason for visit</Label>
            <Input value={values.reason} onChange={(e) => set("reason", e.target.value)} placeholder="e.g. Follow-up chest pain evaluation" />
          </FormGroup>
          <FormGroup>
            <Label>Notes</Label>
            <Textarea value={values.notes} onChange={(e) => set("notes", e.target.value)} />
          </FormGroup>
        </div>
      </Card>

      {error && <p className="text-[13px] text-urgent bg-urgent-tint px-3 py-2 rounded-lg">{error}</p>}

      <div className="flex gap-3">
        <Button type="submit" disabled={saving}>
          {saving ? "Saving…" : appointmentId ? "Save changes" : "Schedule appointment"}
        </Button>
        <Button type="button" variant="secondary" onClick={() => router.back()}>Cancel</Button>
      </div>
    </form>
  );
}
