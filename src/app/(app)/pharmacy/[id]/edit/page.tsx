import { notFound } from "next/navigation";
import { getMedicine } from "@/lib/data/pharmacy";
import { MedicineForm } from "@/components/forms/MedicineForm";

export default async function EditMedicinePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const medicine = await getMedicine(Number(id));
  if (!medicine) notFound();

  return (
    <div className="max-w-2xl flex flex-col gap-1">
      <h2 className="font-display text-xl font-semibold text-ink">Edit {medicine.name}</h2>
      <p className="text-[13px] text-ink-muted mb-5 font-mono">{medicine.sku}</p>
      <MedicineForm
        medicineId={medicine.id}
        initial={{
          name: medicine.name,
          category: medicine.category,
          manufacturer: medicine.manufacturer || "",
          unit: medicine.unit,
          stockQuantity: String(medicine.stock_quantity),
          reorderLevel: String(medicine.reorder_level),
          unitPrice: String(medicine.unit_price),
          expiryDate: medicine.expiry_date ? String(medicine.expiry_date).slice(0, 10) : "",
        }}
      />
    </div>
  );
}
