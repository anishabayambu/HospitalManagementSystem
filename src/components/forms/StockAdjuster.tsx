"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Minus, Plus } from "lucide-react";

export function StockAdjuster({ medicineId, quantity }: { medicineId: number; quantity: number }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function adjust(delta: number) {
    setBusy(true);
    await fetch(`/api/medicines/${medicineId}/stock`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ delta }),
    });
    router.refresh();
    setBusy(false);
  }

  return (
    <div className="flex items-center gap-1.5">
      <button
        disabled={busy || quantity <= 0}
        onClick={() => adjust(-10)}
        className="h-6 w-6 flex items-center justify-center rounded-md border border-line text-ink-muted hover:bg-line-soft disabled:opacity-40"
      >
        <Minus size={11} />
      </button>
      <span className="font-mono text-[13px] w-10 text-center">{quantity}</span>
      <button
        disabled={busy}
        onClick={() => adjust(10)}
        className="h-6 w-6 flex items-center justify-center rounded-md border border-line text-ink-muted hover:bg-line-soft disabled:opacity-40"
      >
        <Plus size={11} />
      </button>
    </div>
  );
}
