import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

export function StatCard({
  label,
  value,
  icon: Icon,
  tone = "primary",
  trend,
}: {
  label: string;
  value: string | number;
  icon: LucideIcon;
  tone?: "primary" | "urgent" | "success" | "info";
  trend?: string;
}) {
  const toneClasses = {
    primary: "bg-primary-tint text-primary-deep",
    urgent: "bg-urgent-tint text-urgent",
    success: "bg-success-tint text-success",
    info: "bg-info-tint text-info",
  }[tone];

  return (
    <div className="bg-surface border border-line rounded-2xl p-5 flex flex-col gap-3">
      <div className="flex items-start justify-between">
        <span className={cn("h-9 w-9 rounded-xl flex items-center justify-center", toneClasses)}>
          <Icon size={18} strokeWidth={2} />
        </span>
        {trend && (
          <span className="text-[12px] font-mono text-ink-faint">{trend}</span>
        )}
      </div>
      <div>
        <p className="text-2xl font-display font-semibold text-ink leading-none">{value}</p>
        <p className="text-[13px] text-ink-muted mt-1.5">{label}</p>
      </div>
    </div>
  );
}
