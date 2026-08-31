import { DoctorForm } from "@/components/forms/DoctorForm";

export default function NewDoctorPage() {
  return (
    <div className="max-w-3xl flex flex-col gap-1">
      <h2 className="font-display text-xl font-semibold text-ink">Add a doctor</h2>
      <p className="text-[13px] text-ink-muted mb-5">A doctor code is assigned automatically on save.</p>
      <DoctorForm />
    </div>
  );
}
