import { AdmissionForm } from "@/components/forms/AdmissionForm";

export default function NewAdmissionPage() {
  return (
    <div className="max-w-2xl flex flex-col gap-1">
      <h2 className="font-display text-xl font-semibold text-ink">Admit a patient</h2>
      <p className="text-[13px] text-ink-muted mb-5">Assigns an available bed and marks the patient as admitted.</p>
      <AdmissionForm />
    </div>
  );
}
