import { StaffForm } from "@/components/forms/StaffForm";

export default function NewStaffPage() {
  return (
    <div className="max-w-2xl flex flex-col gap-1">
      <h2 className="font-display text-xl font-semibold text-ink">Add a staff member</h2>
      <p className="text-[13px] text-ink-muted mb-5">A staff code is assigned automatically on save.</p>
      <StaffForm />
    </div>
  );
}
