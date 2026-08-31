import Link from "next/link";
import {
  Users,
  BedDouble,
  CalendarClock,
  Receipt,
  ArrowRight,
  AlertTriangle,
} from "lucide-react";
import { StatCard } from "@/components/ui/StatCard";
import { Card, CardHeader } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/Badge";
import { Avatar } from "@/components/ui/Avatar";
import { WeeklyVolumeChart } from "@/components/charts/WeeklyVolumeChart";
import {
  getDashboardStats,
  getUpcomingAppointments,
  getRecentAdmissions,
  getWeeklyAppointmentVolume,
  getDepartmentLoad,
} from "@/lib/data/dashboard";
import { formatCurrency, formatDate, formatTime } from "@/lib/utils";

export const dynamic = "force-dynamic";

function buildWeekSeries(rows: { appointment_date: string; n: number }[]) {
  const days: { day: string; n: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const iso = d.toISOString().slice(0, 10);
    const match = rows.find((r) => r.appointment_date === iso);
    days.push({ day: d.toLocaleDateString("en-US", { weekday: "short" }), n: match?.n ?? 0 });
  }
  return days;
}

export default async function DashboardPage() {
  const [stats, upcoming, admissions, weekly, departments] = await Promise.all([
    getDashboardStats(),
    getUpcomingAppointments(),
    getRecentAdmissions(),
    getWeeklyAppointmentVolume(),
    getDepartmentLoad(),
  ]);

  const bedOccupancyPct = stats.bedTotal ? Math.round((stats.bedOccupied / stats.bedTotal) * 100) : 0;
  const maxDeptLoad = Math.max(1, ...departments.map((d: any) => d.n));

  return (
    <div className="flex flex-col gap-6">
      {/* Vitals strip — signature element */}
      <div className="rounded-2xl bg-primary-deep text-white px-6 py-5 flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-8 overflow-hidden relative">
        <svg viewBox="0 0 300 40" className="absolute right-0 bottom-0 w-64 h-16 opacity-20" fill="none">
          <path
            d="M0 20 H90 L100 5 L112 35 L122 20 H160 L170 10 L180 30 L190 20 H300"
            stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
          />
        </svg>
        <div className="relative">
          <p className="text-[12px] uppercase tracking-wide text-white/60 font-medium">Today's pulse</p>
          <p className="font-display text-lg font-semibold mt-0.5">
            {formatDate(new Date(), { weekday: "long" })}
          </p>
        </div>
        <div className="relative grid grid-cols-3 sm:flex sm:items-center gap-x-8 gap-y-3 sm:ml-auto font-mono">
          <div>
            <p className="text-2xl font-semibold leading-none">{stats.todayAppointments}</p>
            <p className="text-[11px] text-white/60 mt-1">appointments today</p>
          </div>
          <div>
            <p className="text-2xl font-semibold leading-none">{bedOccupancyPct}%</p>
            <p className="text-[11px] text-white/60 mt-1">bed occupancy</p>
          </div>
          <div>
            <p className="text-2xl font-semibold leading-none">{stats.admittedPatients}</p>
            <p className="text-[11px] text-white/60 mt-1">patients admitted</p>
          </div>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total patients" value={stats.totalPatients} icon={Users} tone="primary" />
        <StatCard
          label="Beds available"
          value={`${stats.bedAvailable} / ${stats.bedTotal}`}
          icon={BedDouble}
          tone="info"
        />
        <StatCard label="Active doctors" value={stats.activeDoctors} icon={CalendarClock} tone="success" />
        <StatCard
          label="Outstanding balance"
          value={formatCurrency(stats.pendingRevenue)}
          icon={Receipt}
          tone="urgent"
          trend={`${stats.pendingInvoiceCount} invoices`}
        />
      </div>

      {stats.lowStockCount > 0 && (
        <Link
          href="/pharmacy"
          className="flex items-center gap-3 rounded-xl border border-warn/30 bg-warn-tint px-4 py-3 text-[13.5px] text-warn hover:brightness-[0.98] transition"
        >
          <AlertTriangle size={17} className="shrink-0" />
          <span>
            <strong>{stats.lowStockCount} medicine{stats.lowStockCount === 1 ? "" : "s"}</strong> at or
            below reorder level in the pharmacy inventory.
          </span>
          <ArrowRight size={15} className="ml-auto shrink-0" />
        </Link>
      )}

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Weekly volume chart */}
        <Card className="lg:col-span-2">
          <CardHeader title="Appointment volume" subtitle="Last 7 days across all departments" />
          <div className="px-3 pb-4">
            <WeeklyVolumeChart data={buildWeekSeries(weekly)} />
          </div>
        </Card>

        {/* Department load today */}
        <Card>
          <CardHeader title="Today by department" subtitle="Scheduled appointments" />
          <div className="px-5 pb-5 flex flex-col gap-3.5">
            {departments.map((d: any) => (
              <div key={d.name}>
                <div className="flex items-center justify-between text-[13px] mb-1">
                  <span className="text-ink-muted">{d.name}</span>
                  <span className="font-mono text-ink font-medium">{d.n}</span>
                </div>
                <div className="h-1.5 rounded-full bg-line-soft overflow-hidden">
                  <div
                    className="h-full bg-primary rounded-full"
                    style={{ width: `${(d.n / maxDeptLoad) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Upcoming appointments */}
        <Card>
          <CardHeader
            title="Upcoming appointments"
            subtitle={`${upcoming.length} scheduled`}
            action={
              <Link href="/appointments" className="text-[13px] font-medium text-primary hover:underline flex items-center gap-1">
                View all <ArrowRight size={13} />
              </Link>
            }
          />
          <div className="px-2 pb-2">
            {upcoming.length === 0 && (
              <p className="text-[13px] text-ink-muted px-3 pb-4">Nothing scheduled — the board is clear.</p>
            )}
            {upcoming.map((a: any) => (
              <div key={a.id} className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-line-soft/60">
                <Avatar name={a.patient_name} size={34} />
                <div className="min-w-0 flex-1">
                  <p className="text-[13.5px] font-medium text-ink truncate">{a.patient_name}</p>
                  <p className="text-[12px] text-ink-muted truncate">
                    {a.doctor_name} · {a.specialization}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-[12px] font-mono text-ink-muted">{formatTime(a.appointment_time)}</p>
                  <StatusBadge status={a.status} />
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Recent admissions */}
        <Card>
          <CardHeader
            title="Recent admissions"
            subtitle="Currently on the ward"
            action={
              <Link href="/admissions" className="text-[13px] font-medium text-primary hover:underline flex items-center gap-1">
                View all <ArrowRight size={13} />
              </Link>
            }
          />
          <div className="px-2 pb-2">
            {admissions.length === 0 && (
              <p className="text-[13px] text-ink-muted px-3 pb-4">No admissions on record yet.</p>
            )}
            {admissions.map((a: any) => (
              <div key={a.id} className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-line-soft/60">
                <span className="h-8 w-8 rounded-lg bg-info-tint text-info flex items-center justify-center font-mono text-[11px] font-semibold shrink-0">
                  {a.bed_number}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[13.5px] font-medium text-ink truncate">{a.patient_name}</p>
                  <p className="text-[12px] text-ink-muted truncate">{a.ward_name} · {a.diagnosis}</p>
                </div>
                <StatusBadge status={a.status} />
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
