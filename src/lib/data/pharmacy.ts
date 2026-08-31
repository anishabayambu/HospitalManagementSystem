import { query, queryOne, execute } from "@/lib/db";
import { nextCode } from "@/lib/utils";

export async function listMedicines(search?: string) {
  if (search) {
    const like = `%${search}%`;
    return query<any>(
      `SELECT * FROM medicines WHERE name LIKE ? OR category LIKE ? OR sku LIKE ? ORDER BY name ASC`,
      [like, like, like]
    );
  }
  return query<any>(`SELECT * FROM medicines ORDER BY name ASC`);
}

export async function getMedicine(id: number) {
  return queryOne<any>(`SELECT * FROM medicines WHERE id = ?`, [id]);
}

export interface MedicineInput {
  name: string;
  category: string;
  manufacturer?: string;
  unit: string;
  stockQuantity: number;
  reorderLevel: number;
  unitPrice: number;
  expiryDate?: string;
}

export async function createMedicine(input: MedicineInput) {
  const last = await queryOne<any>(`SELECT sku FROM medicines ORDER BY id DESC LIMIT 1`);
  const sku = nextCode("MED", last?.sku ?? null, 5);
  const result = await execute(
    `INSERT INTO medicines (sku, name, category, manufacturer, unit, stock_quantity, reorder_level, unit_price, expiry_date)
     VALUES (?,?,?,?,?,?,?,?,?)`,
    [
      sku,
      input.name,
      input.category,
      input.manufacturer || null,
      input.unit,
      input.stockQuantity,
      input.reorderLevel,
      input.unitPrice,
      input.expiryDate || null,
    ]
  );
  return { id: result.insertId, sku };
}

export async function updateMedicine(id: number, input: MedicineInput) {
  await execute(
    `UPDATE medicines SET
      name=?, category=?, manufacturer=?, unit=?, stock_quantity=?, reorder_level=?, unit_price=?, expiry_date=?
     WHERE id=?`,
    [
      input.name,
      input.category,
      input.manufacturer || null,
      input.unit,
      input.stockQuantity,
      input.reorderLevel,
      input.unitPrice,
      input.expiryDate || null,
      id,
    ]
  );
}

export async function adjustStock(id: number, delta: number) {
  await execute(`UPDATE medicines SET stock_quantity = GREATEST(0, stock_quantity + ?) WHERE id = ?`, [delta, id]);
}

export async function deleteMedicine(id: number) {
  await execute(`DELETE FROM medicines WHERE id = ?`, [id]);
}
