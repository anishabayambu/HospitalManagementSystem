import { PatientForm } from "@/components/forms/PatientForm";

export default function NewPatientPage() {
  return (
    <div className="max-w-3xl flex flex-col gap-1">
      <h2 className="font-display text-xl font-semibold text-ink">Register a new patient</h2>
      <p className="text-[13px] text-ink-muted mb-5">
        A medical record number is assigned automatically on save.
      </p>
      <PatientForm />
    </div>
  );
}
