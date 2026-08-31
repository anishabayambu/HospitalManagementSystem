import { query, queryOne, execute, withTransaction } from "@/lib/db";
import { nextCode } from "@/lib/utils";

export async function listInvoices(status?: string) {
  const where = status ? "WHERE i.status = ?" : "";
  const params = status ? [status] : [];
  return query<any>(
    `SELECT i.*, p.name AS patient_name, p.mrn
     FROM invoices i JOIN patients p ON p.id = i.patient_id
     ${where}
     ORDER BY i.issue_date DESC, i.id DESC`,
    params
  );
}

export async function getInvoice(id: number) {
  const invoice = await queryOne<any>(
    `SELECT i.*, p.name AS patient_name, p.mrn, p.phone, p.address
     FROM invoices i JOIN patients p ON p.id = i.patient_id
     WHERE i.id = ?`,
    [id]
  );
  if (!invoice) return null;
  const items = await query<any>(`SELECT * FROM invoice_items WHERE invoice_id = ?`, [id]);
  return { ...invoice, items };
}

export interface InvoiceItemInput {
  description: string;
  category: string;
  quantity: number;
  unitPrice: number;
}

export interface InvoiceInput {
  patientId: number;
  appointmentId?: number | null;
  admissionId?: number | null;
  dueDate?: string;
  taxRate: number;
  discountAmount: number;
  items: InvoiceItemInput[];
}

export async function createInvoice(input: InvoiceInput) {
  return withTransaction(async (conn) => {
    const [lastRows] = await conn.query<any>(`SELECT invoice_number FROM invoices ORDER BY id DESC LIMIT 1`);
    const invoiceNumber = nextCode("INV", (lastRows as any[])[0]?.invoice_number ?? null, 6);

    const subtotal = input.items.reduce((sum, it) => sum + it.quantity * it.unitPrice, 0);
    const taxAmount = Math.round(subtotal * input.taxRate * 100) / 100;
    const total = Math.max(0, subtotal + taxAmount - input.discountAmount);

    const [result]: any = await conn.execute(
      `INSERT INTO invoices
        (invoice_number, patient_id, appointment_id, admission_id, due_date,
         subtotal, tax_amount, discount_amount, total_amount, amount_paid, status)
       VALUES (?,?,?,?,?,?,?,?,?,0,'PENDING')`,
      [
        invoiceNumber,
        input.patientId,
        input.appointmentId || null,
        input.admissionId || null,
        input.dueDate || null,
        subtotal,
        taxAmount,
        input.discountAmount,
        total,
      ]
    );

    for (const item of input.items) {
      await conn.execute(
        `INSERT INTO invoice_items (invoice_id, description, category, quantity, unit_price)
         VALUES (?,?,?,?,?)`,
        [result.insertId, item.description, item.category, item.quantity, item.unitPrice]
      );
    }

    return { id: result.insertId, invoiceNumber };
  });
}

export async function recordPayment(invoiceId: number, amount: number, paymentMethod: string) {
  return withTransaction(async (conn) => {
    const [rows] = await conn.query<any>(`SELECT * FROM invoices WHERE id = ? FOR UPDATE`, [invoiceId]);
    const invoice = (rows as any[])[0];
    if (!invoice) throw new Error("Invoice not found.");
    if (invoice.status === "PAID" || invoice.status === "CANCELLED") {
      throw new Error("This invoice is already settled.");
    }

    const newPaid = Number(invoice.amount_paid) + amount;
    const status = newPaid >= Number(invoice.total_amount) ? "PAID" : "PARTIALLY_PAID";

    await conn.execute(
      `UPDATE invoices SET amount_paid = ?, status = ?, payment_method = ? WHERE id = ?`,
      [newPaid, status, paymentMethod, invoiceId]
    );

    return { status, amountPaid: newPaid };
  });
}

export async function cancelInvoice(invoiceId: number) {
  await execute(`UPDATE invoices SET status = 'CANCELLED' WHERE id = ?`, [invoiceId]);
}

export async function markOverdueInvoices() {
  await execute(
    `UPDATE invoices SET status = 'OVERDUE'
     WHERE status = 'PENDING' AND due_date IS NOT NULL AND due_date < CURDATE()`
  );
}
