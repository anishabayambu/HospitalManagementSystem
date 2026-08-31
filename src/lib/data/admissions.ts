import { query, queryOne, withTransaction } from "@/lib/db";

export async function listWardsWithBeds() {
  const wards = await query<any>(`SELECT * FROM wards ORDER BY name ASC`);
  const beds = await query<any>(
    `SELECT b.*, ad.id AS admission_id, p.name AS patient_name, p.mrn
     FROM beds b
     LEFT JOIN admissions ad ON ad.bed_id = b.id AND ad.status = 'ADMITTED'
     LEFT JOIN patients p ON p.id = ad.patient_id
     ORDER BY b.bed_number ASC`
  );
  return wards.map((w: any) => ({
    ...w,
    beds: beds.filter((b: any) => b.ward_id === w.id),
  }));
}

export async function listAdmissions(status?: string) {
  const where = status ? `WHERE ad.status = ?` : "";
  const params = status ? [status] : [];
  return query<any>(
    `SELECT ad.*, p.name AS patient_name, p.mrn, d.name AS doctor_name,
            b.bed_number, w.name AS ward_name
     FROM admissions ad
     JOIN patients p ON p.id = ad.patient_id
     JOIN doctors d ON d.id = ad.doctor_id
     JOIN beds b ON b.id = ad.bed_id
     JOIN wards w ON w.id = b.ward_id
     ${where}
     ORDER BY ad.admit_date DESC`,
    params
  );
}

export async function getAdmission(id: number) {
  return queryOne<any>(
    `SELECT ad.*, p.name AS patient_name, p.mrn, p.date_of_birth, p.gender,
            d.name AS doctor_name, d.specialization,
            b.bed_number, b.daily_rate, w.name AS ward_name, w.type AS ward_type
     FROM admissions ad
     JOIN patients p ON p.id = ad.patient_id
     JOIN doctors d ON d.id = ad.doctor_id
     JOIN beds b ON b.id = ad.bed_id
     JOIN wards w ON w.id = b.ward_id
     WHERE ad.id = ?`,
    [id]
  );
}

export interface AdmissionInput {
  patientId: number;
  doctorId: number;
  bedId: number;
  diagnosis: string;
  notes?: string;
}

export async function admitPatient(input: AdmissionInput) {
  return withTransaction(async (conn) => {
    const [bedRows] = await conn.query<any>(`SELECT status FROM beds WHERE id = ? FOR UPDATE`, [input.bedId]);
    const bed = (bedRows as any[])[0];
    if (!bed || bed.status !== "AVAILABLE") {
      throw new Error("That bed is no longer available. Please choose another.");
    }

    const [result]: any = await conn.execute(
      `INSERT INTO admissions (patient_id, doctor_id, bed_id, diagnosis, notes)
       VALUES (?,?,?,?,?)`,
      [input.patientId, input.doctorId, input.bedId, input.diagnosis, input.notes || null]
    );
    await conn.execute(`UPDATE beds SET status = 'OCCUPIED' WHERE id = ?`, [input.bedId]);
    await conn.execute(`UPDATE patients SET status = 'ADMITTED' WHERE id = ?`, [input.patientId]);

    return { id: result.insertId };
  });
}

export async function dischargePatient(admissionId: number, notes?: string) {
  return withTransaction(async (conn) => {
    const [rows] = await conn.query<any>(`SELECT * FROM admissions WHERE id = ? FOR UPDATE`, [admissionId]);
    const admission = (rows as any[])[0];
    if (!admission || admission.status !== "ADMITTED") {
      throw new Error("This admission has already been discharged.");
    }

    await conn.execute(
      `UPDATE admissions SET status = 'DISCHARGED', discharge_date = NOW(), notes = CONCAT(COALESCE(notes,''), ?) WHERE id = ?`,
      [notes ? `\nDischarge notes: ${notes}` : "", admissionId]
    );
    await conn.execute(`UPDATE beds SET status = 'AVAILABLE' WHERE id = ?`, [admission.bed_id]);
    await conn.execute(`UPDATE patients SET status = 'DISCHARGED' WHERE id = ?`, [admission.patient_id]);

    return { ok: true };
  });
}
