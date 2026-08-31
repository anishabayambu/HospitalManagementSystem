import Link from "next/link";
import { Plus, Search } from "lucide-react";
import { listPatients } from "@/lib/data/patients";
import { Card } from "@/components/ui/Card";
import { LinkButton } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/Badge";
import { Avatar } from "@/components/ui/Avatar";
import { Table, THead, Th, Td, Tr, EmptyState } from "@/components/ui/Table";
import { calculateAge, formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function PatientsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const patients = await listPatients(q);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
        <div>
          <p className="text-[13px] text-ink-muted">{patients.length} patients on record</p>
        </div>
        <div className="flex gap-2">
          <form className="relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint" />
            <input
              name="q"
              defaultValue={q}
              placeholder="Search name, MRN or phone…"
              className="h-10 w-64 max-w-full rounded-lg border border-line bg-white pl-9 pr-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
            />
          </form>
          <LinkButton href="/patients/new">
            <Plus size={16} /> New patient
          </LinkButton>
        </div>
      </div>

      <Card>
        {patients.length === 0 ? (
          <EmptyState
            title="No patients found"
            description={q ? `Nothing matches “${q}”. Try another search.` : "Register your first patient to get started."}
            action={<LinkButton href="/patients/new"><Plus size={16} /> New patient</LinkButton>}
          />
        ) : (
          <Table>
            <THead>
              <Th>Patient</Th>
              <Th>MRN</Th>
              <Th>Age / Gender</Th>
              <Th>Blood group</Th>
              <Th>Phone</Th>
              <Th>Status</Th>
              <Th>Registered</Th>
            </THead>
            <tbody>
              {patients.map((p: any) => (
                <Tr key={p.id}>
                  <Td>
                    <Link href={`/patients/${p.id}`} className="flex items-center gap-3 group">
                      <Avatar name={p.name} size={32} />
                      <span className="font-medium text-ink group-hover:text-primary transition-colors">{p.name}</span>
                    </Link>
                  </Td>
                  <Td className="font-mono text-[12.5px] text-ink-muted">{p.mrn}</Td>
                  <Td className="text-ink-muted">{calculateAge(p.date_of_birth)} yrs · {p.gender.charAt(0)}</Td>
                  <Td className="font-mono text-[12.5px]">{p.blood_group}</Td>
                  <Td className="text-ink-muted">{p.phone}</Td>
                  <Td><StatusBadge status={p.status} /></Td>
                  <Td className="text-ink-faint text-[12.5px]">{formatDate(p.created_at)}</Td>
                </Tr>
              ))}
            </tbody>
          </Table>
        )}
      </Card>
    </div>
  );
}
