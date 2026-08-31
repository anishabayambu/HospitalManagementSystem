"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  LayoutDashboard,
  Users,
  Stethoscope,
  CalendarClock,
  BedDouble,
  Receipt,
  Pill,
  UserCog,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { Role } from "@/lib/auth/rbac";
import { canAccess } from "@/lib/auth/rbac";

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, module: "dashboard" as const },
  { href: "/patients", label: "Patients", icon: Users, module: "patients" as const },
  { href: "/doctors", label: "Doctors", icon: Stethoscope, module: "doctors" as const },
  { href: "/appointments", label: "Appointments", icon: CalendarClock, module: "appointments" as const },
  { href: "/admissions", label: "Admissions & Beds", icon: BedDouble, module: "admissions" as const },
  { href: "/billing", label: "Billing", icon: Receipt, module: "billing" as const },
  { href: "/pharmacy", label: "Pharmacy", icon: Pill, module: "pharmacy" as const },
  { href: "/staff", label: "Staff", icon: UserCog, module: "staff" as const },
];

export function Sidebar({ role }: { role: Role }) {
  const pathname = usePathname();

  return (
    <aside className="hidden md:flex w-60 shrink-0 flex-col border-r border-line bg-surface h-screen sticky top-0">
      <div className="h-16 flex items-center gap-2.5 px-5 border-b border-line">
        <span className="h-8 w-8 rounded-lg bg-primary text-white flex items-center justify-center">
          <Activity size={16} />
        </span>
        <span className="font-display font-semibold text-[15px] text-ink">Meridian HMS</span>
      </div>

      <nav className="flex-1 overflow-y-auto py-4 px-3 flex flex-col gap-1">
        {NAV.filter((item) => canAccess(role, item.module)).map((item) => {
          const active = pathname === item.href || pathname.startsWith(item.href + "/");
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-2.5 px-3 h-10 rounded-lg text-[13.5px] font-medium transition-colors",
                active
                  ? "bg-primary-tint text-primary-deep"
                  : "text-ink-muted hover:bg-line-soft hover:text-ink"
              )}
            >
              <Icon size={17} strokeWidth={2} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="p-3 border-t border-line">
        <div className="rounded-xl bg-primary-tint px-3 py-3">
          <p className="text-[12px] font-semibold text-primary-deep">Need a quick add?</p>
          <p className="text-[12px] text-primary-deep/70 mt-0.5">
            Use the “+ New” action on any module page.
          </p>
        </div>
      </div>
    </aside>
  );
}
