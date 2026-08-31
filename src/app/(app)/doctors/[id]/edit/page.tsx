import { notFound } from "next/navigation";
import { getDoctor } from "@/lib/data/doctors";
import { DoctorForm } from "@/components/forms/DoctorForm";

export default async function EditDoctorPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const doctor = await getDoctor(Number(id));
  if (!doctor) notFound();

  return (
    <div className="max-w-3xl flex flex-col gap-1">
      <h2 className="font-display text-xl font-semibold text-ink">Edit {doctor.name}</h2>
      <p className="text-[13px] text-ink-muted mb-5 font-mono">{doctor.doctor_code}</p>
      <DoctorForm
        doctorId={doctor.id}
        initial={{
          name: doctor.name,
          specialization: doctor.specialization,
          departmentId: doctor.department_id ? String(doctor.department_id) : "",
          email: doctor.email || "",
          phone: doctor.phone || "",
          experienceYears: String(doctor.experience_years),
          consultationFee: String(doctor.consultation_fee),
          qualification: doctor.qualification || "",
          availabilityDays: (doctor.availability_days || "").split(",").filter(Boolean),
          status: doctor.status,
        }}
      />
    </div>
  );
}
