import { query, queryOne } from "@/lib/db";

export async function getDashboardStats() {
  const [
    patientCount,
    doctorCount,
    todayAppointments,
    beds,
    admittedCount,
    pendingInvoices,
    lowStock,
  ] = await Promise.all([
    queryOne<any>(`SELECT COUNT(*) AS n FROM patients`),
    queryOne<any>(`SELECT COUNT(*) AS n FROM doctors WHERE status = 'ACTIVE'`),
    queryOne<any>(`SELECT COUNT(*) AS n FROM appointments WHERE appointment_date = CURDATE()`),
    query<any>(`SELECT status, COUNT(*) AS n FROM beds GROUP BY status`),
    queryOne<any>(`SELECT COUNT(*) AS n FROM admissions WHERE status = 'ADMITTED'`),
    queryOne<any>(
      `SELECT COALESCE(SUM(total_amount - amount_paid),0) AS total, COUNT(*) AS n
       FROM invoices WHERE status IN ('PENDING','PARTIALLY_PAID','OVERDUE')`
    ),
    queryOne<any>(`SELECT COUNT(*) AS n FROM medicines WHERE stock_quantity <= reorder_level`),
  ]);

  const bedTotals = beds.reduce(
    (acc: Record<string, number>, row: any) => {
      acc[row.status] = row.n;
      acc.total = (acc.total || 0) + row.n;
      return acc;
    },
    {} as Record<string, number>
  );

  return {
    totalPatients: patientCount?.n ?? 0,
    activeDoctors: doctorCount?.n ?? 0,
    todayAppointments: todayAppointments?.n ?? 0,
    admittedPatients: admittedCount?.n ?? 0,
    bedTotal: bedTotals.total ?? 0,
    bedOccupied: bedTotals.OCCUPIED ?? 0,
    bedAvailable: bedTotals.AVAILABLE ?? 0,
    bedMaintenance: bedTotals.MAINTENANCE ?? 0,
    pendingRevenue: Number(pendingInvoices?.total ?? 0),
    pendingInvoiceCount: pendingInvoices?.n ?? 0,
    lowStockCount: lowStock?.n ?? 0,
  };
}

export async function getUpcomingAppointments(limit = 6) {
  return query<any>(
    `SELECT a.id, a.appointment_date, a.appointment_time, a.status, a.reason,
            p.name AS patient_name, p.mrn,
            d.name AS doctor_name, d.specialization
     FROM appointments a
     JOIN patients p ON p.id = a.patient_id
     JOIN doctors d ON d.id = a.doctor_id
     WHERE a.appointment_date >= CURDATE() AND a.status IN ('SCHEDULED','CONFIRMED')
     ORDER BY a.appointment_date ASC, a.appointment_time ASC
     LIMIT ?`,
    [limit]
  );
}

export async function getRecentAdmissions(limit = 5) {
  return query<any>(
    `SELECT ad.id, ad.admit_date, ad.diagnosis, ad.status,
            p.name AS patient_name, p.mrn,
            b.bed_number, w.name AS ward_name
     FROM admissions ad
     JOIN patients p ON p.id = ad.patient_id
     JOIN beds b ON b.id = ad.bed_id
     JOIN wards w ON w.id = b.ward_id
     ORDER BY ad.admit_date DESC
     LIMIT ?`,
    [limit]
  );
}

export async function getWeeklyAppointmentVolume() {
  return query<any>(
    `SELECT DATE_FORMAT(appointment_date, '%a') AS day, appointment_date, COUNT(*) AS n
     FROM appointments
     WHERE appointment_date BETWEEN DATE_SUB(CURDATE(), INTERVAL 6 DAY) AND CURDATE()
     GROUP BY appointment_date
     ORDER BY appointment_date ASC`
  );
}

export async function getDepartmentLoad() {
  return query<any>(
    `SELECT dep.name, COUNT(a.id) AS n
     FROM departments dep
     LEFT JOIN appointments a ON a.department_id = dep.id AND a.appointment_date = CURDATE()
     GROUP BY dep.id, dep.name
     ORDER BY n DESC`
  );
}
