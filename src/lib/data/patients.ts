import { query, queryOne, execute } from "@/lib/db";
import { nextCode } from "@/lib/utils";

export async function listPatients(search?: string) {
  if (search) {
    const like = `%${search}%`;
    return query<any>(
      `SELECT * FROM patients
       WHERE name LIKE ? OR mrn LIKE ? OR phone LIKE ?
       ORDER BY created_at DESC`,
      [like, like, like]
    );
  }
  return query<any>(`SELECT * FROM patients ORDER BY created_at DESC`);
}

export async function getPatient(id: number) {
  return queryOne<any>(`SELECT * FROM patients WHERE id = ?`, [id]);
}

export async function getPatientHistory(id: number) {
  const [appointments, admissions, invoices, prescriptions] = await Promise.all([
    query<any>(
      `SELECT a.*, d.name AS doctor_name, d.specialization
       FROM appointments a JOIN doctors d ON d.id = a.doctor_id
       WHERE a.patient_id = ? ORDER BY a.appointment_date DESC, a.appointment_time DESC`,
      [id]
    ),
    query<any>(
      `SELECT ad.*, d.name AS doctor_name, b.bed_number, w.name AS ward_name
       FROM admissions ad
       JOIN doctors d ON d.id = ad.doctor_id
       JOIN beds b ON b.id = ad.bed_id
       JOIN wards w ON w.id = b.ward_id
       WHERE ad.patient_id = ? ORDER BY ad.admit_date DESC`,
      [id]
    ),
    query<any>(`SELECT * FROM invoices WHERE patient_id = ? ORDER BY issue_date DESC`, [id]),
    query<any>(
      `SELECT pr.*, m.name AS medicine_name, d.name AS doctor_name
       FROM prescriptions pr
       JOIN medicines m ON m.id = pr.medicine_id
       JOIN doctors d ON d.id = pr.doctor_id
       WHERE pr.patient_id = ? ORDER BY pr.created_at DESC`,
      [id]
    ),
  ]);
  return { appointments, admissions, invoices, prescriptions };
}

export interface PatientInput {
  name: string;
  dateOfBirth: string;
  gender: string;
  bloodGroup: string;
  phone: string;
  email?: string;
  address?: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  allergies?: string;
  chronicConditions?: string;
}

export async function createPatient(input: PatientInput) {
  const last = await queryOne<any>(`SELECT mrn FROM patients ORDER BY id DESC LIMIT 1`);
  const mrn = nextCode("MRN", last?.mrn ?? null, 5);

  const result = await execute(
    `INSERT INTO patients
      (mrn, name, date_of_birth, gender, blood_group, phone, email, address,
       emergency_contact_name, emergency_contact_phone, allergies, chronic_conditions)
     VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`,
    [
      mrn,
      input.name,
      input.dateOfBirth,
      input.gender,
      input.bloodGroup || "UNKNOWN",
      input.phone,
      input.email || null,
      input.address || null,
      input.emergencyContactName || null,
      input.emergencyContactPhone || null,
      input.allergies || null,
      input.chronicConditions || null,
    ]
  );
  return { id: result.insertId, mrn };
}

export async function updatePatient(id: number, input: PatientInput) {
  await execute(
    `UPDATE patients SET
      name=?, date_of_birth=?, gender=?, blood_group=?, phone=?, email=?, address=?,
      emergency_contact_name=?, emergency_contact_phone=?, allergies=?, chronic_conditions=?
     WHERE id=?`,
    [
      input.name,
      input.dateOfBirth,
      input.gender,
      input.bloodGroup || "UNKNOWN",
      input.phone,
      input.email || null,
      input.address || null,
      input.emergencyContactName || null,
      input.emergencyContactPhone || null,
      input.allergies || null,
      input.chronicConditions || null,
      id,
    ]
  );
}

export async function deletePatient(id: number) {
  await execute(`DELETE FROM patients WHERE id = ?`, [id]);
}
