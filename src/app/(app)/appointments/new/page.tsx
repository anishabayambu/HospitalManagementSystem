import { AppointmentForm } from "@/components/forms/AppointmentForm";

export default function NewAppointmentPage() {
  return (
    <div className="max-w-3xl flex flex-col gap-1">
      <h2 className="font-display text-xl font-semibold text-ink">Schedule an appointment</h2>
      <p className="text-[13px] text-ink-muted mb-5">Booking a slot checks the doctor's calendar for conflicts.</p>
      <AppointmentForm />
    </div>
  );
}
