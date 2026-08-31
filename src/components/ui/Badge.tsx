import { cn } from "@/lib/utils";

type Tone = "primary" | "success" | "urgent" | "info" | "warn" | "neutral";

const toneClasses: Record<Tone, string> = {
  primary: "bg-primary-tint text-primary-deep",
  success: "bg-success-tint text-success",
  urgent: "bg-urgent-tint text-urgent",
  info: "bg-info-tint text-info",
  warn: "bg-warn-tint text-warn",
  neutral: "bg-line-soft text-ink-muted",
};

export function Badge({
  children,
  tone = "neutral",
  dot = false,
  className,
}: {
  children: React.ReactNode;
  tone?: Tone;
  dot?: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-medium leading-none",
        toneClasses[tone],
        className
      )}
    >
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current" />}
      {children}
    </span>
  );
}

const STATUS_TONE: Record<string, Tone> = {
  // appointments
  SCHEDULED: "info",
  CONFIRMED: "primary",
  COMPLETED: "success",
  CANCELLED: "neutral",
  NO_SHOW: "urgent",
  // admissions / patients
  ADMITTED: "urgent",
  DISCHARGED: "success",
  ACTIVE: "success",
  // beds
  AVAILABLE: "success",
  OCCUPIED: "urgent",
  MAINTENANCE: "warn",
  // invoices
  PAID: "success",
  PENDING: "warn",
  PARTIALLY_PAID: "info",
  OVERDUE: "urgent",
  // doctors / staff
  ON_LEAVE: "warn",
  INACTIVE: "neutral",
  TERMINATED: "neutral",
  SUSPENDED: "neutral",
};

export function StatusBadge({ status }: { status: string }) {
  const tone = STATUS_TONE[status] ?? "neutral";
  return (
    <Badge tone={tone} dot>
      {status.replaceAll("_", " ")}
    </Badge>
  );
}
