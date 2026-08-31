import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const patientSchema = z.object({
  name: z.string().min(2).max(120),
  dateOfBirth: z.string().min(1),
  gender: z.enum(["MALE", "FEMALE", "OTHER"]),
  bloodGroup: z
    .enum(["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-", "UNKNOWN"])
    .default("UNKNOWN"),
  phone: z.string().min(5).max(30),
  email: z.string().email().optional().or(z.literal("")),
  address: z.string().max(255).optional().or(z.literal("")),
  emergencyContactName: z.string().max(120).optional().or(z.literal("")),
  emergencyContactPhone: z.string().max(30).optional().or(z.literal("")),
  allergies: z.string().max(255).optional().or(z.literal("")),
  chronicConditions: z.string().max(255).optional().or(z.literal("")),
});

export const doctorSchema = z.object({
  name: z.string().min(2).max(120),
  specialization: z.string().min(2).max(120),
  departmentId: z.number().int().positive().nullable().optional(),
  email: z.string().email().optional().or(z.literal("")),
  phone: z.string().max(30).optional().or(z.literal("")),
  experienceYears: z.number().int().min(0).max(70).default(0),
  consultationFee: z.number().min(0).default(0),
  qualification: z.string().max(255).optional().or(z.literal("")),
  availabilityDays: z.string().max(60).default("Mon,Tue,Wed,Thu,Fri"),
  status: z.enum(["ACTIVE", "ON_LEAVE", "INACTIVE"]).default("ACTIVE"),
});

export const appointmentSchema = z.object({
  patientId: z.number().int().positive(),
  doctorId: z.number().int().positive(),
  departmentId: z.number().int().positive().nullable().optional(),
  appointmentDate: z.string().min(1),
  appointmentTime: z.string().min(1),
  durationMinutes: z.number().int().positive().default(30),
  reason: z.string().max(255).optional().or(z.literal("")),
  status: z
    .enum(["SCHEDULED", "CONFIRMED", "COMPLETED", "CANCELLED", "NO_SHOW"])
    .default("SCHEDULED"),
  notes: z.string().max(2000).optional().or(z.literal("")),
});

export const admissionSchema = z.object({
  patientId: z.number().int().positive(),
  doctorId: z.number().int().positive(),
  bedId: z.number().int().positive(),
  diagnosis: z.string().min(2).max(255),
  notes: z.string().max(2000).optional().or(z.literal("")),
});

export const dischargeSchema = z.object({
  notes: z.string().max(2000).optional().or(z.literal("")),
});

export const medicineSchema = z.object({
  name: z.string().min(2).max(150),
  category: z.string().min(2).max(80),
  manufacturer: z.string().max(120).optional().or(z.literal("")),
  unit: z.string().min(1).max(30).default("tablet"),
  stockQuantity: z.number().int().min(0).default(0),
  reorderLevel: z.number().int().min(0).default(20),
  unitPrice: z.number().min(0).default(0),
  expiryDate: z.string().optional().or(z.literal("")),
});

export const invoiceItemSchema = z.object({
  description: z.string().min(1).max(255),
  category: z.enum(["CONSULTATION", "ROOM_CHARGE", "MEDICINE", "LAB_TEST", "PROCEDURE", "OTHER"]),
  quantity: z.number().int().positive().default(1),
  unitPrice: z.number().min(0),
});

export const invoiceSchema = z.object({
  patientId: z.number().int().positive(),
  appointmentId: z.number().int().positive().nullable().optional(),
  admissionId: z.number().int().positive().nullable().optional(),
  dueDate: z.string().optional().or(z.literal("")),
  taxRate: z.number().min(0).max(1).default(0.08),
  discountAmount: z.number().min(0).default(0),
  items: z.array(invoiceItemSchema).min(1),
});

export const invoicePaymentSchema = z.object({
  amount: z.number().positive(),
  paymentMethod: z.enum(["CASH", "CARD", "INSURANCE", "BANK_TRANSFER", "ONLINE"]),
});

export const staffSchema = z.object({
  name: z.string().min(2).max(120),
  designation: z.string().min(2).max(100),
  departmentId: z.number().int().positive().nullable().optional(),
  phone: z.string().max(30).optional().or(z.literal("")),
  email: z.string().email().optional().or(z.literal("")),
  shift: z.enum(["MORNING", "EVENING", "NIGHT"]).default("MORNING"),
  status: z.enum(["ACTIVE", "ON_LEAVE", "TERMINATED"]).default("ACTIVE"),
});
