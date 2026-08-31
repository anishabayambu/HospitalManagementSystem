"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Textarea, Label } from "@/components/ui/Field";

export function DischargeAction({ admissionId }: { admissionId: number }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleDischarge() {
    setBusy(true);
    setError(null);
    const res = await fetch(`/api/admissions/${admissionId}/discharge`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ notes }),
    });
    if (!res.ok) {
      const data = await res.json();
      setError(data.error || "Couldn't discharge this patient.");
      setBusy(false);
      return;
    }
    router.refresh();
    setOpen(false);
    setBusy(false);
  }

  if (!open) {
    return (
      <Button size="sm" variant="secondary" onClick={() => setOpen(true)}>
        Discharge
      </Button>
    );
  }

  return (
    <div className="bg-line-soft rounded-xl p-4 flex flex-col gap-3 max-w-md">
      <Label>Discharge summary (optional)</Label>
      <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Condition on discharge, follow-up instructions…" />
      {error && <p className="text-[13px] text-urgent">{error}</p>}
      <div className="flex gap-2">
        <Button size="sm" onClick={handleDischarge} disabled={busy}>
          {busy ? "Discharging…" : "Confirm discharge"}
        </Button>
        <Button size="sm" variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
      </div>
    </div>
  );
}
