import { notFound } from "next/navigation";
import { getAppointment } from "@/lib/data/appointments";
import { AppointmentForm } from "@/components/forms/AppointmentForm";

export default async function EditAppointmentPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const appointment = await getAppointment(Number(id));
  if (!appointment) notFound();

  return (
    <div className="max-w-3xl flex flex-col gap-1">
      <h2 className="font-display text-xl font-semibold text-ink">Edit appointment</h2>
      <p className="text-[13px] text-ink-muted mb-5">{appointment.patient_name} with {appointment.doctor_name}</p>
      <AppointmentForm
        appointmentId={appointment.id}
        initial={{
          patientId: String(appointment.patient_id),
          doctorId: String(appointment.doctor_id),
          appointmentDate: String(appointment.appointment_date).slice(0, 10),
          appointmentTime: String(appointment.appointment_time).slice(0, 5),
          durationMinutes: String(appointment.duration_minutes),
          reason: appointment.reason || "",
          status: appointment.status,
          notes: appointment.notes || "",
        }}
      />
    </div>
  );
}
