import { MedicineForm } from "@/components/forms/MedicineForm";

export default function NewMedicinePage() {
  return (
    <div className="max-w-2xl flex flex-col gap-1">
      <h2 className="font-display text-xl font-semibold text-ink">Add a medicine</h2>
      <p className="text-[13px] text-ink-muted mb-5">A SKU is assigned automatically on save.</p>
      <MedicineForm />
    </div>
  );
}
