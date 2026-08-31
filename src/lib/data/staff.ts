import { query, queryOne, execute } from "@/lib/db";
import { nextCode } from "@/lib/utils";

export async function listStaff(search?: string) {
  const base = `
    SELECT s.*, dep.name AS department_name
    FROM staff s LEFT JOIN departments dep ON dep.id = s.department_id`;
  if (search) {
    const like = `%${search}%`;
    return query<any>(`${base} WHERE s.name LIKE ? OR s.designation LIKE ? ORDER BY s.name ASC`, [like, like]);
  }
  return query<any>(`${base} ORDER BY s.name ASC`);
}

export async function getStaffMember(id: number) {
  return queryOne<any>(
    `SELECT s.*, dep.name AS department_name FROM staff s LEFT JOIN departments dep ON dep.id = s.department_id WHERE s.id = ?`,
    [id]
  );
}

export interface StaffInput {
  name: string;
  designation: string;
  departmentId?: number | null;
  phone?: string;
  email?: string;
  shift: string;
  status: string;
}

export async function createStaff(input: StaffInput) {
  const last = await queryOne<any>(`SELECT staff_code FROM staff ORDER BY id DESC LIMIT 1`);
  const code = nextCode("STF", last?.staff_code ?? null, 4);
  const result = await execute(
    `INSERT INTO staff (staff_code, name, designation, department_id, phone, email, shift, status)
     VALUES (?,?,?,?,?,?,?,?)`,
    [code, input.name, input.designation, input.departmentId || null, input.phone || null, input.email || null, input.shift, input.status]
  );
  return { id: result.insertId, code };
}

export async function updateStaff(id: number, input: StaffInput) {
  await execute(
    `UPDATE staff SET name=?, designation=?, department_id=?, phone=?, email=?, shift=?, status=? WHERE id=?`,
    [input.name, input.designation, input.departmentId || null, input.phone || null, input.email || null, input.shift, input.status, id]
  );
}

export async function deleteStaff(id: number) {
  await execute(`DELETE FROM staff WHERE id = ?`, [id]);
}
