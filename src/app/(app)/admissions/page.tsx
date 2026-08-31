import Link from "next/link";
import { Plus, BedDouble } from "lucide-react";
import { listWardsWithBeds, listAdmissions } from "@/lib/data/admissions";
import { Card, CardHeader } from "@/components/ui/Card";
import { LinkButton } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/Badge";
import { Table, THead, Th, Td, Tr, EmptyState } from "@/components/ui/Table";
import { DischargeAction } from "@/components/forms/DischargeAction";
import { cn, formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

const BED_TONE: Record<string, string> = {
  AVAILABLE: "bg-success-tint text-success border-success/20",
  OCCUPIED: "bg-urgent-tint text-urgent border-urgent/20",
  MAINTENANCE: "bg-warn-tint text-warn border-warn/20",
};

export default async function AdmissionsPage() {
  const [wards, admitted] = await Promise.all([listWardsWithBeds(), listAdmissions("ADMITTED")]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <p className="text-[13px] text-ink-muted">{admitted.length} patients currently admitted</p>
        <LinkButton href="/admissions/new"><Plus size={16} /> Admit patient</LinkButton>
      </div>

      <Card>
        <CardHeader title="Ward occupancy" subtitle="Tap a bed's patient row below for details" />
        <div className="px-5 pb-5 flex flex-col gap-5">
          {wards.map((ward: any) => (
            <div key={ward.id}>
              <div className="flex items-center justify-between mb-2">
                <p className="text-[13.5px] font-medium text-ink">{ward.name}</p>
                <p className="text-[12px] text-ink-faint">{ward.type} · {ward.floor}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {ward.beds.map((bed: any) => (
                  <div
                    key={bed.id}
                    title={bed.patient_name ? `${bed.patient_name} (${bed.mrn})` : bed.status}
                    className={cn(
                      "h-16 w-20 rounded-xl border flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium",
                      BED_TONE[bed.status]
                    )}
                  >
                    <BedDouble size={15} />
                    <span className="font-mono text-[11px]">{bed.bed_number}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="px-5 pb-5 flex gap-4 text-[12px] text-ink-muted border-t border-line-soft pt-4">
          <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-success"></span> Available</span>
          <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-urgent"></span> Occupied</span>
          <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-warn"></span> Maintenance</span>
        </div>
      </Card>

      <Card>
        <CardHeader title="Current admissions" subtitle={`${admitted.length} on the ward`} />
        {admitted.length === 0 ? (
          <EmptyState title="No patients currently admitted" />
        ) : (
          <Table>
            <THead>
              <Th>Patient</Th><Th>Bed</Th><Th>Doctor</Th><Th>Diagnosis</Th><Th>Admitted</Th><Th>&nbsp;</Th>
            </THead>
            <tbody>
              {admitted.map((a: any) => (
                <Tr key={a.id}>
                  <Td>
                    <Link href={`/patients/${a.patient_id}`} className="font-medium text-ink hover:text-primary">
                      {a.patient_name}
                    </Link>
                    <p className="text-[11.5px] text-ink-faint font-mono">{a.mrn}</p>
                  </Td>
                  <Td className="font-mono text-[12.5px]">{a.ward_name} · {a.bed_number}</Td>
                  <Td>{a.doctor_name}</Td>
                  <Td className="text-ink-muted max-w-[200px] truncate">{a.diagnosis}</Td>
                  <Td className="whitespace-nowrap text-ink-muted">{formatDate(a.admit_date)}</Td>
                  <Td><DischargeAction admissionId={a.id} /></Td>
                </Tr>
              ))}
            </tbody>
          </Table>
        )}
      </Card>
    </div>
  );
}
