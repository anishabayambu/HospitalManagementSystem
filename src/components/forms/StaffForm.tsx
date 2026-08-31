"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Input, Select, Label, FormGroup } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

export interface StaffFormValues {
  name: string;
  designation: string;
  departmentId: string;
  phone: string;
  email: string;
  shift: string;
  status: string;
}

const BLANK: StaffFormValues = {
  name: "",
  designation: "",
  departmentId: "",
  phone: "",
  email: "",
  shift: "MORNING",
  status: "ACTIVE",
};

export function StaffForm({ staffId, initial }: { staffId?: number; initial?: Partial<StaffFormValues> }) {
  const router = useRouter();
  const [values, setValues] = useState<StaffFormValues>({ ...BLANK, ...initial });
  const [departments, setDepartments] = useState<{ id: number; name: string }[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/departments").then((r) => r.json()).then((d) => setDepartments(d.departments || []));
  }, []);

  function set<K extends keyof StaffFormValues>(key: K, value: StaffFormValues[K]) {
    setValues((v) => ({ ...v, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    const payload = {
      name: values.name,
      designation: values.designation,
      departmentId: values.departmentId ? Number(values.departmentId) : null,
      phone: values.phone,
      email: values.email,
      shift: values.shift,
      status: values.status,
    };
    const url = staffId ? `/api/staff/${staffId}` : "/api/staff";
    const res = await fetch(url, {
      method: staffId ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Couldn't save this staff member.");
      setSaving(false);
      return;
    }
    router.push("/staff");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      <Card className="p-5">
        <div className="grid sm:grid-cols-2 gap-4">
          <FormGroup>
            <Label required>Full name</Label>
            <Input required value={values.name} onChange={(e) => set("name", e.target.value)} />
          </FormGroup>
          <FormGroup>
            <Label required>Designation</Label>
            <Input required value={values.designation} onChange={(e) => set("designation", e.target.value)} placeholder="Staff Nurse — ICU" />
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
            <Label>Shift</Label>
            <Select value={values.shift} onChange={(e) => set("shift", e.target.value)}>
              <option value="MORNING">Morning</option>
              <option value="EVENING">Evening</option>
              <option value="NIGHT">Night</option>
            </Select>
          </FormGroup>
          <FormGroup>
            <Label>Phone</Label>
            <Input value={values.phone} onChange={(e) => set("phone", e.target.value)} />
          </FormGroup>
          <FormGroup>
            <Label>Email</Label>
            <Input type="email" value={values.email} onChange={(e) => set("email", e.target.value)} />
          </FormGroup>
          <FormGroup>
            <Label>Status</Label>
            <Select value={values.status} onChange={(e) => set("status", e.target.value)}>
              <option value="ACTIVE">Active</option>
              <option value="ON_LEAVE">On leave</option>
              <option value="TERMINATED">Terminated</option>
            </Select>
          </FormGroup>
        </div>
      </Card>

      {error && <p className="text-[13px] text-urgent bg-urgent-tint px-3 py-2 rounded-lg">{error}</p>}

      <div className="flex gap-3">
        <Button type="submit" disabled={saving}>{saving ? "Saving…" : staffId ? "Save changes" : "Add staff member"}</Button>
        <Button type="button" variant="secondary" onClick={() => router.back()}>Cancel</Button>
      </div>
    </form>
  );
}
