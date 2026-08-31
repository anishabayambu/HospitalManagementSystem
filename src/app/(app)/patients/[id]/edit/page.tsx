import { notFound } from "next/navigation";
import { getPatient } from "@/lib/data/patients";
import { PatientForm } from "@/components/forms/PatientForm";

export default async function EditPatientPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const patient = await getPatient(Number(id));
  if (!patient) notFound();

  return (
    <div className="max-w-3xl flex flex-col gap-1">
      <h2 className="font-display text-xl font-semibold text-ink">Edit {patient.name}</h2>
      <p className="text-[13px] text-ink-muted mb-5 font-mono">{patient.mrn}</p>
      <PatientForm
        patientId={patient.id}
        initial={{
          name: patient.name,
          dateOfBirth: String(patient.date_of_birth).slice(0, 10),
          gender: patient.gender,
          bloodGroup: patient.blood_group,
          phone: patient.phone,
          email: patient.email || "",
          address: patient.address || "",
          emergencyContactName: patient.emergency_contact_name || "",
          emergencyContactPhone: patient.emergency_contact_phone || "",
          allergies: patient.allergies || "",
          chronicConditions: patient.chronic_conditions || "",
        }}
      />
    </div>
  );
}
