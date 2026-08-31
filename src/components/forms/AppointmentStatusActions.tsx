"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, X, CalendarCheck } from "lucide-react";

const NEXT_ACTIONS: Record<string, { label: string; to: string; icon: any }[]> = {
  SCHEDULED: [
    { label: "Confirm", to: "CONFIRMED", icon: CalendarCheck },
    { label: "Cancel", to: "CANCELLED", icon: X },
  ],
  CONFIRMED: [
    { label: "Complete", to: "COMPLETED", icon: Check },
    { label: "No-show", to: "NO_SHOW", icon: X },
  ],
};

export function AppointmentStatusActions({ id, status }: { id: number; status: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const actions = NEXT_ACTIONS[status];
  if (!actions) return <span className="text-ink-faint text-[12.5px]">—</span>;

  async function setStatus(to: string) {
    setBusy(true);
    await fetch(`/api/appointments/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: to }),
    });
    router.refresh();
    setBusy(false);
  }

  return (
    <div className="flex gap-1.5">
      {actions.map((a) => (
        <button
          key={a.to}
          disabled={busy}
          onClick={() => setStatus(a.to)}
          className="h-7 px-2.5 rounded-md text-[12px] font-medium border border-line text-ink-muted hover:bg-line-soft disabled:opacity-50 flex items-center gap-1"
        >
          <a.icon size={12} /> {a.label}
        </button>
      ))}
    </div>
  );
}
