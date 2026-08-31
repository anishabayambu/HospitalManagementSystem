import { Plus } from "lucide-react";
import { listAppointments } from "@/lib/data/appointments";
import { Card } from "@/components/ui/Card";
import { LinkButton } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/Badge";
import { Avatar } from "@/components/ui/Avatar";
import { Table, THead, Th, Td, Tr, EmptyState } from "@/components/ui/Table";
import { AppointmentStatusActions } from "@/components/forms/AppointmentStatusActions";
import { formatDate, formatTime } from "@/lib/utils";

export const dynamic = "force-dynamic";

const STATUS_OPTIONS = ["SCHEDULED", "CONFIRMED", "COMPLETED", "CANCELLED", "NO_SHOW"];

export default async function AppointmentsPage({
  searchParams,
}: {
  searchParams: Promise<{ date?: string; status?: string }>;
}) {
  const { date, status } = await searchParams;
  const appointments = await listAppointments({ date, status });

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
        <p className="text-[13px] text-ink-muted">{appointments.length} appointments</p>
        <div className="flex flex-wrap gap-2">
          <form className="flex gap-2">
            <input
              type="date"
              name="date"
              defaultValue={date}
              className="h-10 rounded-lg border border-line bg-white px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
            />
            <select
              name="status"
              defaultValue={status || ""}
              className="h-10 rounded-lg border border-line bg-white px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
            >
              <option value="">All statuses</option>
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>{s.replaceAll("_", " ")}</option>
              ))}
            </select>
            <button type="submit" className="h-10 px-3 rounded-lg border border-line text-sm text-ink-muted hover:bg-line-soft">
              Filter
            </button>
          </form>
          <LinkButton href="/appointments/new"><Plus size={16} /> New appointment</LinkButton>
        </div>
      </div>

      <Card>
        {appointments.length === 0 ? (
          <EmptyState
            title="No appointments found"
            description="Try adjusting your filters, or schedule a new appointment."
            action={<LinkButton href="/appointments/new"><Plus size={16} /> New appointment</LinkButton>}
          />
        ) : (
          <Table>
            <THead>
              <Th>Patient</Th>
              <Th>Doctor</Th>
              <Th>Date & time</Th>
              <Th>Reason</Th>
              <Th>Status</Th>
              <Th>Actions</Th>
            </THead>
            <tbody>
              {appointments.map((a: any) => (
                <Tr key={a.id}>
                  <Td>
                    <div className="flex items-center gap-2.5">
                      <Avatar name={a.patient_name} size={30} />
                      <div>
                        <p className="font-medium text-ink text-[13.5px]">{a.patient_name}</p>
                        <p className="text-[11.5px] text-ink-faint font-mono">{a.mrn}</p>
                      </div>
                    </div>
                  </Td>
                  <Td>
                    <p className="text-[13.5px]">{a.doctor_name}</p>
                    <p className="text-[11.5px] text-ink-faint">{a.specialization}</p>
                  </Td>
                  <Td className="whitespace-nowrap">
                    {formatDate(a.appointment_date)}
                    <span className="text-ink-faint font-mono text-[12px]"> · {formatTime(a.appointment_time)}</span>
                  </Td>
                  <Td className="text-ink-muted max-w-[220px] truncate">{a.reason || "—"}</Td>
                  <Td><StatusBadge status={a.status} /></Td>
                  <Td><AppointmentStatusActions id={a.id} status={a.status} /></Td>
                </Tr>
              ))}
            </tbody>
          </Table>
        )}
      </Card>
    </div>
  );
}
