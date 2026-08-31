import Link from "next/link";
import { Plus, Search, Stethoscope, Clock } from "lucide-react";
import { listDoctors } from "@/lib/data/doctors";
import { LinkButton } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/Badge";
import { Avatar } from "@/components/ui/Avatar";
import { EmptyState } from "@/components/ui/Table";
import { formatCurrency } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function DoctorsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const doctors = await listDoctors(q);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
        <p className="text-[13px] text-ink-muted">{doctors.length} doctors on staff</p>
        <div className="flex gap-2">
          <form className="relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint" />
            <input
              name="q"
              defaultValue={q}
              placeholder="Search name or specialty…"
              className="h-10 w-64 max-w-full rounded-lg border border-line bg-white pl-9 pr-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
            />
          </form>
          <LinkButton href="/doctors/new"><Plus size={16} /> Add doctor</LinkButton>
        </div>
      </div>

      {doctors.length === 0 ? (
        <div className="bg-surface border border-line rounded-2xl">
          <EmptyState title="No doctors found" description={q ? `Nothing matches “${q}”.` : "Add your first doctor to build a schedule."} />
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {doctors.map((d: any) => (
            <Link
              key={d.id}
              href={`/doctors/${d.id}`}
              className="bg-surface border border-line rounded-2xl p-5 flex flex-col gap-3 hover:border-primary/40 hover:shadow-sm transition-all"
            >
              <div className="flex items-start justify-between">
                <Avatar name={d.name} size={44} />
                <StatusBadge status={d.status} />
              </div>
              <div>
                <p className="font-display font-semibold text-ink">{d.name}</p>
                <p className="text-[13px] text-ink-muted flex items-center gap-1.5 mt-0.5">
                  <Stethoscope size={13} /> {d.specialization}
                </p>
              </div>
              <div className="flex items-center justify-between text-[12.5px] text-ink-muted pt-2 border-t border-line-soft">
                <span className="font-mono">{d.doctor_code}</span>
                <span>{d.department_name || "Unassigned"}</span>
              </div>
              <div className="flex items-center justify-between text-[12.5px]">
                <span className="flex items-center gap-1.5 text-ink-muted"><Clock size={12} /> {d.experience_years} yrs exp.</span>
                <span className="font-mono font-medium text-ink">{formatCurrency(d.consultation_fee)}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
