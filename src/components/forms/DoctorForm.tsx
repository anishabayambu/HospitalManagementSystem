"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Input, Select, Label, FormGroup } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export interface DoctorFormValues {
  name: string;
  specialization: string;
  departmentId: string;
  email: string;
  phone: string;
  experienceYears: string;
  consultationFee: string;
  qualification: string;
  availabilityDays: string[];
  status: string;
}

const BLANK: DoctorFormValues = {
  name: "",
  specialization: "",
  departmentId: "",
  email: "",
  phone: "",
  experienceYears: "0",
  consultationFee: "0",
  qualification: "",
  availabilityDays: ["Mon", "Tue", "Wed", "Thu", "Fri"],
  status: "ACTIVE",
};

export function DoctorForm({ doctorId, initial }: { doctorId?: number; initial?: Partial<DoctorFormValues> }) {
  const router = useRouter();
  const [values, setValues] = useState<DoctorFormValues>({ ...BLANK, ...initial });
  const [departments, setDepartments] = useState<{ id: number; name: string }[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/departments")
      .then((r) => r.json())
      .then((d) => setDepartments(d.departments || []));
  }, []);

  function set<K extends keyof DoctorFormValues>(key: K, value: DoctorFormValues[K]) {
    setValues((v) => ({ ...v, [key]: value }));
  }

  function toggleDay(day: string) {
    setValues((v) => ({
      ...v,
      availabilityDays: v.availabilityDays.includes(day)
        ? v.availabilityDays.filter((d) => d !== day)
        : [...v.availabilityDays, day],
    }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    const payload = {
      name: values.name,
      specialization: values.specialization,
      departmentId: values.departmentId ? Number(values.departmentId) : null,
      email: values.email,
      phone: values.phone,
      experienceYears: Number(values.experienceYears) || 0,
      consultationFee: Number(values.consultationFee) || 0,
      qualification: values.qualification,
      availabilityDays: values.availabilityDays.join(","),
      status: values.status,
    };
    const url = doctorId ? `/api/doctors/${doctorId}` : "/api/doctors";
    const res = await fetch(url, {
      method: doctorId ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Couldn't save this doctor.");
      setSaving(false);
      return;
    }
    router.push(doctorId ? `/doctors/${doctorId}` : `/doctors/${data.doctor.id}`);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      <Card className="p-5">
        <h3 className="font-display font-semibold text-[15px] mb-4">Profile</h3>
        <div className="grid sm:grid-cols-2 gap-4">
          <FormGroup>
            <Label required>Full name</Label>
            <Input required value={values.name} onChange={(e) => set("name", e.target.value)} placeholder="Dr. Jane Doe" />
          </FormGroup>
          <FormGroup>
            <Label required>Specialization</Label>
            <Input required value={values.specialization} onChange={(e) => set("specialization", e.target.value)} placeholder="Cardiologist" />
          </FormGroup>
          <FormGroup>
            <Label>Department</Label>
            <Select value={values.departmentId} onChange={(e) => set("departmentId", e.target.value)}>
              <option value="">— Unassigned —</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </Select>
          </FormGroup>
          <FormGroup>
            <Label>Qualification</Label>
            <Input value={values.qualification} onChange={(e) => set("qualification", e.target.value)} placeholder="MD, DM Cardiology" />
          </FormGroup>
          <FormGroup>
            <Label>Years of experience</Label>
            <Input type="number" min={0} value={values.experienceYears} onChange={(e) => set("experienceYears", e.target.value)} />
          </FormGroup>
          <FormGroup>
            <Label>Consultation fee (USD)</Label>
            <Input type="number" min={0} step="0.01" value={values.consultationFee} onChange={(e) => set("consultationFee", e.target.value)} />
          </FormGroup>
          <FormGroup>
            <Label>Status</Label>
            <Select value={values.status} onChange={(e) => set("status", e.target.value)}>
              <option value="ACTIVE">Active</option>
              <option value="ON_LEAVE">On leave</option>
              <option value="INACTIVE">Inactive</option>
            </Select>
          </FormGroup>
        </div>
      </Card>

      <Card className="p-5">
        <h3 className="font-display font-semibold text-[15px] mb-4">Contact & availability</h3>
        <div className="grid sm:grid-cols-2 gap-4">
          <FormGroup>
            <Label>Email</Label>
            <Input type="email" value={values.email} onChange={(e) => set("email", e.target.value)} />
          </FormGroup>
          <FormGroup>
            <Label>Phone</Label>
            <Input value={values.phone} onChange={(e) => set("phone", e.target.value)} />
          </FormGroup>
        </div>
        <div className="mt-4">
          <Label>Available days</Label>
          <div className="flex flex-wrap gap-2 mt-1">
            {DAYS.map((day) => {
              const active = values.availabilityDays.includes(day);
              return (
                <button
                  type="button"
                  key={day}
                  onClick={() => toggleDay(day)}
                  className={`h-9 px-3.5 rounded-lg text-[13px] font-medium border transition-colors ${
                    active
                      ? "bg-primary-tint border-primary/30 text-primary-deep"
                      : "border-line text-ink-muted hover:bg-line-soft"
                  }`}
                >
                  {day}
                </button>
              );
            })}
          </div>
        </div>
      </Card>

      {error && <p className="text-[13px] text-urgent bg-urgent-tint px-3 py-2 rounded-lg">{error}</p>}

      <div className="flex gap-3">
        <Button type="submit" disabled={saving}>
          {saving ? "Saving…" : doctorId ? "Save changes" : "Add doctor"}
        </Button>
        <Button type="button" variant="secondary" onClick={() => router.back()}>Cancel</Button>
      </div>
    </form>
  );
}
