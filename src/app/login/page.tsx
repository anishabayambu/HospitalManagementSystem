"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Activity, Stethoscope, ShieldCheck } from "lucide-react";
import { Input, Label, FormGroup } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState("admin@meridian.hms");
  const [password, setPassword] = useState("Password123!");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Something went wrong. Try again.");
        setLoading(false);
        return;
      }
      router.push(params.get("next") || "/dashboard");
      router.refresh();
    } catch {
      setError("Couldn't reach the server. Check your connection and try again.");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-[1.05fr_1fr]">
      {/* Branding panel */}
      <div className="hidden lg:flex relative flex-col justify-between bg-primary-deep text-white p-12 overflow-hidden">
        <div
          className="absolute inset-0 opacity-[0.12]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 20% 20%, white 1px, transparent 1px), radial-gradient(circle at 60% 70%, white 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />
        <div className="relative flex items-center gap-2.5">
          <span className="h-9 w-9 rounded-lg bg-white/15 flex items-center justify-center">
            <Activity size={18} />
          </span>
          <span className="font-display font-semibold text-lg tracking-tight">Meridian HMS</span>
        </div>

        <div className="relative">
          <h1 className="font-display text-[2.6rem] leading-[1.08] font-semibold max-w-md">
            Every patient, bed and bill — on one steady pulse.
          </h1>
          <p className="text-white/70 mt-4 max-w-md text-[15px] leading-relaxed">
            Meridian brings admissions, scheduling, pharmacy stock and billing
            together, so your front desk and clinical teams read from the
            same chart.
          </p>

          {/* Signature vitals trace */}
          <svg viewBox="0 0 480 80" className="w-full max-w-md mt-10 h-16" fill="none">
            <path
              d="M0 40 H150 L165 10 L180 70 L195 40 H240 L255 20 L270 60 L285 40 H480"
              stroke="#7FD8CE"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="vitals-trace"
              strokeDasharray="8 4"
            />
          </svg>

          <div className="flex gap-6 mt-2 text-[13px] text-white/70 font-mono">
            <span className="flex items-center gap-1.5"><Stethoscope size={14}/> 6 departments</span>
            <span className="flex items-center gap-1.5"><ShieldCheck size={14}/> role-based access</span>
          </div>
        </div>

        <p className="relative text-[12px] text-white/45">
          © {new Date().getFullYear()} Meridian Health Systems
        </p>
      </div>

      {/* Form panel */}
      <div className="flex items-center justify-center p-6 sm:p-10 bg-canvas">
        <div className="w-full max-w-sm">
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <span className="h-9 w-9 rounded-lg bg-primary-tint text-primary-deep flex items-center justify-center">
              <Activity size={18} />
            </span>
            <span className="font-display font-semibold text-lg">Meridian HMS</span>
          </div>

          <h2 className="font-display text-2xl font-semibold text-ink">Sign in</h2>
          <p className="text-ink-muted text-sm mt-1.5 mb-8">
            Access the front desk, ward and pharmacy console.
          </p>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <FormGroup>
              <Label required>Work email</Label>
              <Input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@meridian.hms"
                autoComplete="email"
              />
            </FormGroup>
            <FormGroup>
              <Label required>Password</Label>
              <Input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                autoComplete="current-password"
              />
            </FormGroup>

            {error && (
              <p className="text-[13px] text-urgent bg-urgent-tint px-3 py-2 rounded-lg">{error}</p>
            )}

            <Button type="submit" disabled={loading} className="w-full mt-2">
              {loading ? "Signing in…" : "Sign in"}
            </Button>
          </form>

          <div className="mt-8 rounded-xl border border-line bg-white p-4">
            <p className="text-[12px] font-semibold text-ink-muted uppercase tracking-wide mb-2">
              Demo accounts — password Password123!
            </p>
            <ul className="text-[13px] text-ink-muted font-mono space-y-1">
              <li>admin@meridian.hms — Administrator</li>
              <li>n.rao@meridian.hms — Doctor</li>
              <li>p.shah@meridian.hms — Receptionist</li>
              <li>m.diaz@meridian.hms — Pharmacist</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}
