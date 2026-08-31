import type { SessionPayload } from "./session";

export type Role = SessionPayload["role"];

/** Which roles may access which top-level modules. ADMIN always has full access. */
export const MODULE_ACCESS: Record<string, Role[]> = {
  dashboard: ["ADMIN", "DOCTOR", "RECEPTIONIST", "PHARMACIST", "NURSE"],
  patients: ["ADMIN", "DOCTOR", "RECEPTIONIST", "NURSE"],
  doctors: ["ADMIN", "RECEPTIONIST"],
  appointments: ["ADMIN", "DOCTOR", "RECEPTIONIST", "NURSE"],
  admissions: ["ADMIN", "DOCTOR", "RECEPTIONIST", "NURSE"],
  billing: ["ADMIN", "RECEPTIONIST"],
  pharmacy: ["ADMIN", "PHARMACIST", "DOCTOR"],
  staff: ["ADMIN"],
};

export function canAccess(role: Role, moduleKey: keyof typeof MODULE_ACCESS): boolean {
  if (role === "ADMIN") return true;
  return MODULE_ACCESS[moduleKey]?.includes(role) ?? false;
}

export const ROLE_LABEL: Record<Role, string> = {
  ADMIN: "Administrator",
  DOCTOR: "Doctor",
  RECEPTIONIST: "Receptionist",
  PHARMACIST: "Pharmacist",
  NURSE: "Nurse",
};
