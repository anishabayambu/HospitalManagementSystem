import { query, queryOne, execute } from "@/lib/db";
import { nextCode } from "@/lib/utils";

export async function listDoctors(search?: string) {
  const base = `
    SELECT d.*, dep.name AS department_name
    FROM doctors d
    LEFT JOIN departments dep ON dep.id = d.department_id`;
  if (search) {
    const like = `%${search}%`;
    return query<any>(
      `${base} WHERE d.name LIKE ? OR d.specialization LIKE ? ORDER BY d.name ASC`,
      [like, like]
    );
  }
  return query<any>(`${base} ORDER BY d.name ASC`);
}

export async function getDoctor(id: number) {
  return queryOne<any>(
    `SELECT d.*, dep.name AS department_name
     FROM doctors d LEFT JOIN departments dep ON dep.id = d.department_id
     WHERE d.id = ?`,
    [id]
  );
}

export async function getDoctorSchedule(id: number) {
  return query<any>(
    `SELECT a.*, p.name AS patient_name, p.mrn
     FROM appointments a JOIN patients p ON p.id = a.patient_id
     WHERE a.doctor_id = ? AND a.appointment_date >= CURDATE()
     ORDER BY a.appointment_date ASC, a.appointment_time ASC LIMIT 20`,
    [id]
  );
}

export async function listDepartments() {
  return query<any>(`SELECT * FROM departments ORDER BY name ASC`);
}

export interface DoctorInput {
  name: string;
  specialization: string;
  departmentId?: number | null;
  email?: string;
  phone?: string;
  experienceYears: number;
  consultationFee: number;
  qualification?: string;
  availabilityDays: string;
  status: string;
}

export async function createDoctor(input: DoctorInput) {
  const last = await queryOne<any>(`SELECT doctor_code FROM doctors ORDER BY id DESC LIMIT 1`);
  const code = nextCode("DOC", last?.doctor_code ?? null, 4);
  const result = await execute(
    `INSERT INTO doctors
      (doctor_code, name, specialization, department_id, email, phone, experience_years,
       consultation_fee, qualification, availability_days, status)
     VALUES (?,?,?,?,?,?,?,?,?,?,?)`,
    [
      code,
      input.name,
      input.specialization,
      input.departmentId || null,
      input.email || null,
      input.phone || null,
      input.experienceYears,
      input.consultationFee,
      input.qualification || null,
      input.availabilityDays,
      input.status,
    ]
  );
  return { id: result.insertId, code };
}

export async function updateDoctor(id: number, input: DoctorInput) {
  await execute(
    `UPDATE doctors SET
      name=?, specialization=?, department_id=?, email=?, phone=?, experience_years=?,
      consultation_fee=?, qualification=?, availability_days=?, status=?
     WHERE id=?`,
    [
      input.name,
      input.specialization,
      input.departmentId || null,
      input.email || null,
      input.phone || null,
      input.experienceYears,
      input.consultationFee,
      input.qualification || null,
      input.availabilityDays,
      input.status,
      id,
    ]
  );
}

export async function deleteDoctor(id: number) {
  await execute(`DELETE FROM doctors WHERE id = ?`, [id]);
}
