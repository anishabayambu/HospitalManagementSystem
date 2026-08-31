import Link from "next/link";
import { notFound } from "next/navigation";
import { Pencil, Phone, Mail, MapPin, ShieldAlert, HeartPulse } from "lucide-react";
import { getPatient, getPatientHistory } from "@/lib/data/patients";
import { Card, CardHeader } from "@/components/ui/Card";
import { Avatar } from "@/components/ui/Avatar";
import { LinkButton } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/Badge";
import { Table, THead, Th, Td, Tr, EmptyState } from "@/components/ui/Table";
import { calculateAge, formatCurrency, formatDate, formatTime } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function PatientDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const patient = await getPatient(Number(id));
  if (!patient) notFound();

  const history = await getPatientHistory(Number(id));

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center gap-4 justify-between">
        <div className="flex items-center gap-4">
          <Avatar name={patient.name} size={52} />
          <div>
            <div className="flex items-center gap-2.5">
              <h2 className="font-display text-xl font-semibold text-ink">{patient.name}</h2>
              <StatusBadge status={patient.status} />
            </div>
            <p className="text-[13px] text-ink-muted font-mono mt-0.5">
              {patient.mrn} · {calculateAge(patient.date_of_birth)} yrs · {patient.gender} · {patient.blood_group}
            </p>
          </div>
        </div>
        <LinkButton href={`/patients/${patient.id}/edit`} variant="secondary">
          <Pencil size={15} /> Edit
        </LinkButton>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 flex flex-col gap-6">
          <Card className="p-5">
            <h3 className="font-display font-semibold text-[14px] mb-3.5">Contact</h3>
            <div className="flex flex-col gap-2.5 text-[13.5px]">
              <div className="flex items-center gap-2.5 text-ink-muted"><Phone size={14} className="text-ink-faint"/> {patient.phone}</div>
              {patient.email && <div className="flex items-center gap-2.5 text-ink-muted"><Mail size={14} className="text-ink-faint"/> {patient.email}</div>}
              {patient.address && <div className="flex items-center gap-2.5 text-ink-muted"><MapPin size={14} className="text-ink-faint"/> {patient.address}</div>}
            </div>
            {(patient.emergency_contact_name || patient.emergency_contact_phone) && (
              <div className="mt-4 pt-4 border-t border-line-soft">
                <p className="text-[11.5px] font-semibold uppercase tracking-wide text-ink-faint mb-1.5">Emergency contact</p>
                <p className="text-[13.5px] text-ink">{patient.emergency_contact_name}</p>
                <p className="text-[13px] text-ink-muted">{patient.emergency_contact_phone}</p>
              </div>
            )}
          </Card>

          <Card className="p-5">
            <h3 className="font-display font-semibold text-[14px] mb-3.5">Clinical notes</h3>
            <div className="flex flex-col gap-3">
              <div>
                <p className="text-[11.5px] font-semibold uppercase tracking-wide text-ink-faint mb-1 flex items-center gap-1.5">
                  <ShieldAlert size={12} /> Allergies
                </p>
                <p className="text-[13.5px] text-ink">{patient.allergies || "None recorded"}</p>
              </div>
              <div>
                <p className="text-[11.5px] font-semibold uppercase tracking-wide text-ink-faint mb-1 flex items-center gap-1.5">
                  <HeartPulse size={12} /> Chronic conditions
                </p>
                <p className="text-[13.5px] text-ink">{patient.chronic_conditions || "None recorded"}</p>
              </div>
            </div>
          </Card>
        </div>

        <div className="lg:col-span-2 flex flex-col gap-6">
          <Card>
            <CardHeader title="Appointment history" subtitle={`${history.appointments.length} total`} />
            {history.appointments.length === 0 ? (
              <EmptyState title="No appointments yet" />
            ) : (
              <Table>
                <THead>
                  <Th>Date</Th><Th>Doctor</Th><Th>Reason</Th><Th>Status</Th>
                </THead>
                <tbody>
                  {history.appointments.map((a: any) => (
                    <Tr key={a.id}>
                      <Td className="whitespace-nowrap">{formatDate(a.appointment_date)} · <span className="font-mono text-ink-muted">{formatTime(a.appointment_time)}</span></Td>
                      <Td>{a.doctor_name}<span className="text-ink-faint"> · {a.specialization}</span></Td>
                      <Td className="text-ink-muted">{a.reason || "—"}</Td>
                      <Td><StatusBadge status={a.status} /></Td>
                    </Tr>
                  ))}
                </tbody>
              </Table>
            )}
          </Card>

          <Card>
            <CardHeader title="Admissions" subtitle={`${history.admissions.length} total`} />
            {history.admissions.length === 0 ? (
              <EmptyState title="No admissions on record" />
            ) : (
              <Table>
                <THead>
                  <Th>Admitted</Th><Th>Ward / Bed</Th><Th>Diagnosis</Th><Th>Doctor</Th><Th>Status</Th>
                </THead>
                <tbody>
                  {history.admissions.map((a: any) => (
                    <Tr key={a.id}>
                      <Td className="whitespace-nowrap">{formatDate(a.admit_date)}</Td>
                      <Td className="font-mono text-[12.5px]">{a.ward_name} · {a.bed_number}</Td>
                      <Td className="text-ink-muted">{a.diagnosis}</Td>
                      <Td>{a.doctor_name}</Td>
                      <Td><StatusBadge status={a.status} /></Td>
                    </Tr>
                  ))}
                </tbody>
              </Table>
            )}
          </Card>

          <Card>
            <CardHeader title="Prescriptions" subtitle={`${history.prescriptions.length} total`} />
            {history.prescriptions.length === 0 ? (
              <EmptyState title="No prescriptions on record" />
            ) : (
              <Table>
                <THead>
                  <Th>Medicine</Th><Th>Dosage</Th><Th>Frequency</Th><Th>Duration</Th><Th>Prescribed by</Th>
                </THead>
                <tbody>
                  {history.prescriptions.map((p: any) => (
                    <Tr key={p.id}>
                      <Td className="font-medium">{p.medicine_name}</Td>
                      <Td className="text-ink-muted">{p.dosage}</Td>
                      <Td className="text-ink-muted">{p.frequency}</Td>
                      <Td className="text-ink-muted">{p.duration_days} days</Td>
                      <Td>{p.doctor_name}</Td>
                    </Tr>
                  ))}
                </tbody>
              </Table>
            )}
          </Card>

          <Card>
            <CardHeader title="Billing" subtitle={`${history.invoices.length} invoices`} action={
              <Link href="/billing" className="text-[13px] font-medium text-primary hover:underline">View billing</Link>
            } />
            {history.invoices.length === 0 ? (
              <EmptyState title="No invoices yet" />
            ) : (
              <Table>
                <THead>
                  <Th>Invoice</Th><Th>Issued</Th><Th>Total</Th><Th>Paid</Th><Th>Status</Th>
                </THead>
                <tbody>
                  {history.invoices.map((inv: any) => (
                    <Tr key={inv.id}>
                      <Td className="font-mono text-[12.5px]">{inv.invoice_number}</Td>
                      <Td className="whitespace-nowrap">{formatDate(inv.issue_date)}</Td>
                      <Td className="font-mono">{formatCurrency(inv.total_amount)}</Td>
                      <Td className="font-mono text-ink-muted">{formatCurrency(inv.amount_paid)}</Td>
                      <Td><StatusBadge status={inv.status} /></Td>
                    </Tr>
                  ))}
                </tbody>
              </Table>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
