import { Plus, Search } from "lucide-react";
import { listStaff } from "@/lib/data/staff";
import { Card } from "@/components/ui/Card";
import { LinkButton } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/Badge";
import { Avatar } from "@/components/ui/Avatar";
import { Table, THead, Th, Td, Tr, EmptyState } from "@/components/ui/Table";

export const dynamic = "force-dynamic";

export default async function StaffPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const staff = await listStaff(q);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
        <p className="text-[13px] text-ink-muted">{staff.length} staff members</p>
        <div className="flex gap-2">
          <form className="relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint" />
            <input
              name="q"
              defaultValue={q}
              placeholder="Search name or role…"
              className="h-10 w-64 max-w-full rounded-lg border border-line bg-white pl-9 pr-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
            />
          </form>
          <LinkButton href="/staff/new"><Plus size={16} /> Add staff</LinkButton>
        </div>
      </div>

      <Card>
        {staff.length === 0 ? (
          <EmptyState title="No staff found" action={<LinkButton href="/staff/new"><Plus size={16} /> Add staff</LinkButton>} />
        ) : (
          <Table>
            <THead>
              <Th>Name</Th><Th>Code</Th><Th>Designation</Th><Th>Department</Th><Th>Shift</Th><Th>Status</Th>
            </THead>
            <tbody>
              {staff.map((s: any) => (
                <Tr key={s.id}>
                  <Td>
                    <a href={`/staff/${s.id}/edit`} className="flex items-center gap-3 group">
                      <Avatar name={s.name} size={30} />
                      <span className="font-medium text-ink group-hover:text-primary">{s.name}</span>
                    </a>
                  </Td>
                  <Td className="font-mono text-[12.5px] text-ink-muted">{s.staff_code}</Td>
                  <Td>{s.designation}</Td>
                  <Td className="text-ink-muted">{s.department_name || "—"}</Td>
                  <Td className="text-ink-muted">{s.shift.charAt(0) + s.shift.slice(1).toLowerCase()}</Td>
                  <Td><StatusBadge status={s.status} /></Td>
                </Tr>
              ))}
            </tbody>
          </Table>
        )}
      </Card>
    </div>
  );
}
