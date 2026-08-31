import { notFound } from "next/navigation";
import Link from "next/link";
import { getAdmission } from "@/lib/data/admissions";
import { Card } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/Badge";
import { Avatar } from "@/components/ui/Avatar";
import { DischargeAction } from "@/components/forms/DischargeAction";
import { calculateAge, formatCurrency, formatDateTime } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdmissionDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const admission = await getAdmission(Number(id));
  if (!admission) notFound();

  const nights = Math.max(
    1,
    Math.ceil(
      ((admission.discharge_date ? new Date(admission.discharge_date).getTime() : Date.now()) -
        new Date(admission.admit_date).getTime()) /
        (1000 * 60 * 60 * 24)
    )
  );
  const estimatedRoomCost = nights * Number(admission.daily_rate);

  return (
    <div className="flex flex-col gap-6 max-w-3xl">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Avatar name={admission.patient_name} size={48} />
          <div>
            <div className="flex items-center gap-2.5">
              <Link href={`/patients/${admission.patient_id}`} className="font-display text-xl font-semibold text-ink hover:text-primary">
                {admission.patient_name}
              </Link>
              <StatusBadge status={admission.status} />
            </div>
            <p className="text-[13px] text-ink-muted font-mono">
              {admission.mrn} · {calculateAge(admission.date_of_birth)} yrs · {admission.gender}
            </p>
          </div>
        </div>
        {admission.status === "ADMITTED" && <DischargeAction admissionId={admission.id} />}
      </div>

      <Card className="p-5 grid sm:grid-cols-2 gap-5">
        <div>
          <p className="text-[11.5px] font-semibold uppercase tracking-wide text-ink-faint mb-1">Bed</p>
          <p className="text-[14px] font-mono">{admission.ward_name} · {admission.bed_number}</p>
        </div>
        <div>
          <p className="text-[11.5px] font-semibold uppercase tracking-wide text-ink-faint mb-1">Attending doctor</p>
          <p className="text-[14px]">{admission.doctor_name} <span className="text-ink-muted">· {admission.specialization}</span></p>
        </div>
        <div>
          <p className="text-[11.5px] font-semibold uppercase tracking-wide text-ink-faint mb-1">Admitted</p>
          <p className="text-[14px]">{formatDateTime(admission.admit_date)}</p>
        </div>
        <div>
          <p className="text-[11.5px] font-semibold uppercase tracking-wide text-ink-faint mb-1">Discharged</p>
          <p className="text-[14px]">{admission.discharge_date ? formatDateTime(admission.discharge_date) : "Still admitted"}</p>
        </div>
        <div className="sm:col-span-2">
          <p className="text-[11.5px] font-semibold uppercase tracking-wide text-ink-faint mb-1">Diagnosis</p>
          <p className="text-[14px]">{admission.diagnosis}</p>
        </div>
        {admission.notes && (
          <div className="sm:col-span-2">
            <p className="text-[11.5px] font-semibold uppercase tracking-wide text-ink-faint mb-1">Notes</p>
            <p className="text-[14px] text-ink-muted whitespace-pre-line">{admission.notes}</p>
          </div>
        )}
      </Card>

      <Card className="p-5">
        <p className="text-[11.5px] font-semibold uppercase tracking-wide text-ink-faint mb-2">Estimated room charge</p>
        <p className="font-mono text-2xl font-semibold text-ink">{formatCurrency(estimatedRoomCost)}</p>
        <p className="text-[12.5px] text-ink-muted mt-1">{nights} night{nights === 1 ? "" : "s"} × {formatCurrency(admission.daily_rate)}/night</p>
      </Card>
    </div>
  );
}
