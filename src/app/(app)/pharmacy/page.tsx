import Link from "next/link";
import { Plus, Search, AlertTriangle } from "lucide-react";
import { listMedicines } from "@/lib/data/pharmacy";
import { Card } from "@/components/ui/Card";
import { LinkButton } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Table, THead, Th, Td, Tr, EmptyState } from "@/components/ui/Table";
import { StockAdjuster } from "@/components/forms/StockAdjuster";
import { formatCurrency, formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function PharmacyPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const medicines = await listMedicines(q);
  const lowStock = medicines.filter((m: any) => m.stock_quantity <= m.reorder_level);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
        <p className="text-[13px] text-ink-muted">{medicines.length} medicines in inventory</p>
        <div className="flex gap-2">
          <form className="relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint" />
            <input
              name="q"
              defaultValue={q}
              placeholder="Search medicine or category…"
              className="h-10 w-64 max-w-full rounded-lg border border-line bg-white pl-9 pr-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
            />
          </form>
          <LinkButton href="/pharmacy/new"><Plus size={16} /> Add medicine</LinkButton>
        </div>
      </div>

      {lowStock.length > 0 && (
        <div className="flex items-center gap-3 rounded-xl border border-warn/30 bg-warn-tint px-4 py-3 text-[13.5px] text-warn">
          <AlertTriangle size={17} className="shrink-0" />
          <span><strong>{lowStock.length}</strong> medicine{lowStock.length === 1 ? "" : "s"} at or below reorder level.</span>
        </div>
      )}

      <Card>
        {medicines.length === 0 ? (
          <EmptyState title="No medicines found" action={<LinkButton href="/pharmacy/new"><Plus size={16} /> Add medicine</LinkButton>} />
        ) : (
          <Table>
            <THead>
              <Th>Medicine</Th><Th>SKU</Th><Th>Category</Th><Th>Stock</Th><Th>Unit price</Th><Th>Expiry</Th>
            </THead>
            <tbody>
              {medicines.map((m: any) => {
                const low = m.stock_quantity <= m.reorder_level;
                return (
                  <Tr key={m.id}>
                    <Td>
                      <Link href={`/pharmacy/${m.id}/edit`} className="font-medium text-ink hover:text-primary">{m.name}</Link>
                      <p className="text-[11.5px] text-ink-faint">{m.manufacturer || "—"}</p>
                    </Td>
                    <Td className="font-mono text-[12.5px]">{m.sku}</Td>
                    <Td className="text-ink-muted">{m.category}</Td>
                    <Td>
                      <div className="flex items-center gap-2">
                        <StockAdjuster medicineId={m.id} quantity={m.stock_quantity} />
                        {low && <Badge tone="warn">Low</Badge>}
                      </div>
                    </Td>
                    <Td className="font-mono">{formatCurrency(m.unit_price)}</Td>
                    <Td className="text-ink-muted whitespace-nowrap">{m.expiry_date ? formatDate(m.expiry_date) : "—"}</Td>
                  </Tr>
                );
              })}
            </tbody>
          </Table>
        )}
      </Card>
    </div>
  );
}
