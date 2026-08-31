import { query, queryOne, execute } from "@/lib/db";

export async function listAppointments(filters: { date?: string; status?: string; doctorId?: string } = {}) {
  const clauses: string[] = [];
  const params: unknown[] = [];

  if (filters.date) {
    clauses.push("a.appointment_date = ?");
    params.push(filters.date);
  }
  if (filters.status) {
    clauses.push("a.status = ?");
    params.push(filters.status);
  }
  if (filters.doctorId) {
    clauses.push("a.doctor_id = ?");
    params.push(filters.doctorId);
  }

  const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";

  return query<any>(
    `SELECT a.*, p.name AS patient_name, p.mrn, d.name AS doctor_name, d.specialization, dep.name AS department_name
     FROM appointments a
     JOIN patients p ON p.id = a.patient_id
     JOIN doctors d ON d.id = a.doctor_id
     LEFT JOIN departments dep ON dep.id = a.department_id
     ${where}
     ORDER BY a.appointment_date DESC, a.appointment_time DESC`,
    params
  );
}

export async function getAppointment(id: number) {
  return queryOne<any>(
    `SELECT a.*, p.name AS patient_name, p.mrn, d.name AS doctor_name, d.specialization
     FROM appointments a
     JOIN patients p ON p.id = a.patient_id
     JOIN doctors d ON d.id = a.doctor_id
     WHERE a.id = ?`,
    [id]
  );
}

export interface AppointmentInput {
  patientId: number;
  doctorId: number;
  departmentId?: number | null;
  appointmentDate: string;
  appointmentTime: string;
  durationMinutes: number;
  reason?: string;
  status: string;
  notes?: string;
}

export async function createAppointment(input: AppointmentInput) {
  const result = await execute(
    `INSERT INTO appointments
      (patient_id, doctor_id, department_id, appointment_date, appointment_time,
       duration_minutes, reason, status, notes)
     VALUES (?,?,?,?,?,?,?,?,?)`,
    [
      input.patientId,
      input.doctorId,
      input.departmentId || null,
      input.appointmentDate,
      input.appointmentTime,
      input.durationMinutes,
      input.reason || null,
      input.status,
      input.notes || null,
    ]
  );
  return { id: result.insertId };
}

export async function updateAppointment(id: number, input: AppointmentInput) {
  await execute(
    `UPDATE appointments SET
      patient_id=?, doctor_id=?, department_id=?, appointment_date=?, appointment_time=?,
      duration_minutes=?, reason=?, status=?, notes=?
     WHERE id=?`,
    [
      input.patientId,
      input.doctorId,
      input.departmentId || null,
      input.appointmentDate,
      input.appointmentTime,
      input.durationMinutes,
      input.reason || null,
      input.status,
      input.notes || null,
      id,
    ]
  );
}

export async function updateAppointmentStatus(id: number, status: string) {
  await execute(`UPDATE appointments SET status = ? WHERE id = ?`, [status, id]);
}

export async function deleteAppointment(id: number) {
  await execute(`DELETE FROM appointments WHERE id = ?`, [id]);
}

/** Lightweight lookup lists for building the appointment form. */
export async function listPatientOptions() {
  return query<any>(`SELECT id, name, mrn FROM patients ORDER BY name ASC`);
}
export async function listDoctorOptions() {
  return query<any>(
    `SELECT d.id, d.name, d.specialization, d.department_id, dep.name AS department_name
     FROM doctors d LEFT JOIN departments dep ON dep.id = d.department_id
     WHERE d.status = 'ACTIVE' ORDER BY d.name ASC`
  );
}
