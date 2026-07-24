import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import AppShell from "@/components/AppShell";
import { StatCard, SectionCard } from "@/components/ui";
import { principalOverview } from "@/lib/queries";

export default async function PrincipalPage() {
  const session = await getSession();
  if (!session || session.role !== "principal") redirect("/login");

  const overview = principalOverview(session.schoolId);
  const collected = overview.fees.collected ?? 0;
  const due = overview.fees.due ?? 0;
  const collectionPct = collected + due > 0 ? Math.round((collected / (collected + due)) * 100) : 0;

  return (
    <AppShell role="principal" name={session.name} title="School Overview" subtitle="Live metrics across the school.">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <StatCard label="Overall Attendance" value={`${overview.attendancePct}%`} tone={overview.attendancePct >= 90 ? "good" : "warn"} />
        <StatCard label="Fee Collection" value={`${collectionPct}%`} tone={collectionPct >= 85 ? "good" : "warn"} />
        <StatCard label="Students" value={String(overview.counts.students)} />
        <StatCard label="Teachers" value={String(overview.counts.teachers)} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <SectionCard title="Fee Collection">
          <div className="flex justify-between text-sm mb-1">
            <span className="text-ink-soft">Collected</span>
            <span className="font-bold">₹{collected.toLocaleString("en-IN")}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-ink-soft">Outstanding</span>
            <span className="font-bold text-red-500">₹{due.toLocaleString("en-IN")}</span>
          </div>
          <div className="h-2 rounded-full bg-[#F5F7FB] mt-4 overflow-hidden">
            <div className="h-full brand-gradient" style={{ width: `${collectionPct}%` }} />
          </div>
        </SectionCard>

        <SectionCard title="School Structure">
          <div className="flex justify-between text-sm mb-1">
            <span className="text-ink-soft">Classes</span>
            <span className="font-bold">{overview.counts.classes}</span>
          </div>
          <div className="flex justify-between text-sm mb-1">
            <span className="text-ink-soft">Students</span>
            <span className="font-bold">{overview.counts.students}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-ink-soft">Teachers</span>
            <span className="font-bold">{overview.counts.teachers}</span>
          </div>
        </SectionCard>
      </div>

      <SectionCard title="Student Roster & Attendance">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-[11px] uppercase text-ink-faint border-b border-black/5">
              <th className="py-2">Name</th>
              <th className="py-2">Class</th>
              <th className="py-2">Attendance</th>
            </tr>
          </thead>
          <tbody>
            {overview.roster.map((r, i) => (
              <tr key={i} className="border-b border-black/5 last:border-0">
                <td className="py-2 font-semibold">{r.name}</td>
                <td className="py-2 text-ink-soft">{r.grade}{r.section}</td>
                <td className="py-2 font-bold">{r.pct != null ? `${r.pct}%` : "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </SectionCard>
    </AppShell>
  );
}
