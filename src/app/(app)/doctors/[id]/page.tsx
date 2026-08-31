import { notFound } from "next/navigation";
import { Pencil, Mail, Phone, GraduationCap, Clock, Calendar } from "lucide-react";
import { getDoctor, getDoctorSchedule } from "@/lib/data/doctors";
import { Card, CardHeader } from "@/components/ui/Card";
import { Avatar } from "@/components/ui/Avatar";
import { LinkButton } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/Badge";
import { Table, THead, Th, Td, Tr, EmptyState } from "@/components/ui/Table";
import { formatCurrency, formatDate, formatTime } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function DoctorDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const doctor = await getDoctor(Number(id));
  if (!doctor) notFound();
  const schedule = await getDoctorSchedule(Number(id));
  const days: string[] = (doctor.availability_days || "").split(",").filter(Boolean);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center gap-4 justify-between">
        <div className="flex items-center gap-4">
          <Avatar name={doctor.name} size={52} />
          <div>
            <div className="flex items-center gap-2.5">
              <h2 className="font-display text-xl font-semibold text-ink">{doctor.name}</h2>
              <StatusBadge status={doctor.status} />
            </div>
            <p className="text-[13px] text-ink-muted mt-0.5">
              {doctor.specialization} · {doctor.department_name || "Unassigned"} · <span className="font-mono">{doctor.doctor_code}</span>
            </p>
          </div>
        </div>
        <LinkButton href={`/doctors/${doctor.id}/edit`} variant="secondary"><Pencil size={15} /> Edit</LinkButton>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="flex flex-col gap-6">
          <Card className="p-5">
            <h3 className="font-display font-semibold text-[14px] mb-3.5">Details</h3>
            <div className="flex flex-col gap-2.5 text-[13.5px] text-ink-muted">
              {doctor.email && <div className="flex items-center gap-2.5"><Mail size={14} className="text-ink-faint"/> {doctor.email}</div>}
              {doctor.phone && <div className="flex items-center gap-2.5"><Phone size={14} className="text-ink-faint"/> {doctor.phone}</div>}
              {doctor.qualification && <div className="flex items-center gap-2.5"><GraduationCap size={14} className="text-ink-faint"/> {doctor.qualification}</div>}
              <div className="flex items-center gap-2.5"><Clock size={14} className="text-ink-faint"/> {doctor.experience_years} years of experience</div>
            </div>
          </Card>

          <Card className="p-5">
            <h3 className="font-display font-semibold text-[14px] mb-3.5">Consultation fee</h3>
            <p className="font-mono text-2xl font-semibold text-ink">{formatCurrency(doctor.consultation_fee)}</p>
          </Card>

          <Card className="p-5">
            <h3 className="font-display font-semibold text-[14px] mb-3.5 flex items-center gap-2"><Calendar size={15}/> Available days</h3>
            <div className="flex flex-wrap gap-1.5">
              {["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map((day) => (
                <span
                  key={day}
                  className={`h-8 px-3 rounded-lg text-[12.5px] font-medium flex items-center ${
                    days.includes(day) ? "bg-primary-tint text-primary-deep" : "bg-line-soft text-ink-faint"
                  }`}
                >
                  {day}
                </span>
              ))}
            </div>
            <p className="text-[12.5px] text-ink-muted mt-3 font-mono">
              {doctor.shift_start?.slice(0,5)} – {doctor.shift_end?.slice(0,5)}
            </p>
          </Card>
        </div>

        <Card className="lg:col-span-2">
          <CardHeader title="Upcoming schedule" subtitle={`${schedule.length} appointments`} />
          {schedule.length === 0 ? (
            <EmptyState title="Nothing scheduled" description="This doctor has no upcoming appointments." />
          ) : (
            <Table>
              <THead><Th>Date</Th><Th>Time</Th><Th>Patient</Th><Th>Reason</Th><Th>Status</Th></THead>
              <tbody>
                {schedule.map((a: any) => (
                  <Tr key={a.id}>
                    <Td className="whitespace-nowrap">{formatDate(a.appointment_date)}</Td>
                    <Td className="font-mono text-[12.5px]">{formatTime(a.appointment_time)}</Td>
                    <Td>{a.patient_name} <span className="text-ink-faint font-mono text-[12px]">{a.mrn}</span></Td>
                    <Td className="text-ink-muted">{a.reason || "—"}</Td>
                    <Td><StatusBadge status={a.status} /></Td>
                  </Tr>
                ))}
              </tbody>
            </Table>
          )}
        </Card>
      </div>
    </div>
  );
}
