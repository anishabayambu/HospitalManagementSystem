import { notFound } from "next/navigation";
import { getStaffMember } from "@/lib/data/staff";
import { StaffForm } from "@/components/forms/StaffForm";

export default async function EditStaffPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const staff = await getStaffMember(Number(id));
  if (!staff) notFound();

  return (
    <div className="max-w-2xl flex flex-col gap-1">
      <h2 className="font-display text-xl font-semibold text-ink">Edit {staff.name}</h2>
      <p className="text-[13px] text-ink-muted mb-5 font-mono">{staff.staff_code}</p>
      <StaffForm
        staffId={staff.id}
        initial={{
          name: staff.name,
          designation: staff.designation,
          departmentId: staff.department_id ? String(staff.department_id) : "",
          phone: staff.phone || "",
          email: staff.email || "",
          shift: staff.shift,
          status: staff.status,
        }}
      />
    </div>
  );
}
