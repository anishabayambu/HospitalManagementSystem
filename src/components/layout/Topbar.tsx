"use client";

import { useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { Menu, X, LogOut, ChevronDown } from "lucide-react";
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
import { Avatar } from "@/components/ui/Avatar";
import { canAccess, ROLE_LABEL, type Role } from "@/lib/auth/rbac";
import { cn } from "@/lib/utils";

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

const TITLES: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/patients": "Patients",
  "/doctors": "Doctors",
  "/appointments": "Appointments",
  "/admissions": "Admissions & Beds",
  "/billing": "Billing",
  "/pharmacy": "Pharmacy",
  "/staff": "Staff",
};

function deriveTitle(pathname: string): string {
  if (TITLES[pathname]) return TITLES[pathname];
  const base = "/" + pathname.split("/")[1];
  return TITLES[base] ?? "Meridian HMS";
}

export function Topbar({
  name,
  role,
  avatarColor,
}: {
  name: string;
  role: Role;
  avatarColor: string;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const title = deriveTitle(pathname);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <>
      <header className="h-16 border-b border-line bg-surface/80 backdrop-blur sticky top-0 z-30 flex items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <button
            className="md:hidden h-9 w-9 flex items-center justify-center rounded-lg hover:bg-line-soft"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
          >
            <Menu size={20} />
          </button>
          <h1 className="font-display font-semibold text-[17px] text-ink">{title}</h1>
        </div>

        <div className="relative">
          <button
            onClick={() => setMenuOpen((v) => !v)}
            className="flex items-center gap-2.5 pl-1.5 pr-2.5 h-10 rounded-full hover:bg-line-soft transition-colors"
          >
            <Avatar name={name} color={avatarColor} size={30} />
            <span className="hidden sm:flex flex-col items-start leading-tight">
              <span className="text-[13px] font-medium text-ink">{name}</span>
              <span className="text-[11px] text-ink-muted">{ROLE_LABEL[role]}</span>
            </span>
            <ChevronDown size={15} className="text-ink-faint hidden sm:block" />
          </button>

          {menuOpen && (
            <>
              <div className="fixed inset-0 z-30" onClick={() => setMenuOpen(false)} />
              <div className="absolute right-0 mt-2 w-52 bg-surface border border-line rounded-xl shadow-lg py-1.5 z-40">
                <div className="px-3.5 py-2 border-b border-line-soft">
                  <p className="text-[13px] font-medium text-ink">{name}</p>
                  <p className="text-[12px] text-ink-muted">{ROLE_LABEL[role]}</p>
                </div>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2 px-3.5 py-2.5 text-[13px] text-urgent hover:bg-urgent-tint transition-colors"
                >
                  <LogOut size={15} /> Sign out
                </button>
              </div>
            </>
          )}
        </div>
      </header>

      {/* Mobile nav drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-ink/40" onClick={() => setMobileOpen(false)} />
          <div className="absolute left-0 top-0 bottom-0 w-72 bg-surface flex flex-col">
            <div className="h-16 flex items-center justify-between px-5 border-b border-line">
              <div className="flex items-center gap-2.5">
                <span className="h-8 w-8 rounded-lg bg-primary text-white flex items-center justify-center">
                  <Activity size={16} />
                </span>
                <span className="font-display font-semibold text-[15px]">Meridian HMS</span>
              </div>
              <button onClick={() => setMobileOpen(false)} className="h-8 w-8 flex items-center justify-center">
                <X size={18} />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto py-4 px-3 flex flex-col gap-1">
              {NAV.filter((item) => canAccess(role, item.module)).map((item) => {
                const active = pathname === item.href || pathname.startsWith(item.href + "/");
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "flex items-center gap-2.5 px-3 h-10 rounded-lg text-[13.5px] font-medium",
                      active ? "bg-primary-tint text-primary-deep" : "text-ink-muted hover:bg-line-soft"
                    )}
                  >
                    <Icon size={17} />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>
      )}
    </>
  );
}
