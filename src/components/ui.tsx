export function StatCard({ label, value, tone = "default" }: { label: string; value: string; tone?: "default" | "good" | "warn" | "bad" }) {
  const toneColor = { default: "text-foreground", good: "text-green-600", warn: "text-amber-500", bad: "text-red-500" }[tone];
  return (
    <div className="card p-5">
      <div className="text-[11px] font-bold uppercase tracking-wide text-ink-faint">{label}</div>
      <div className={`text-2xl font-extrabold mt-1 ${toneColor}`}>{value}</div>
    </div>
  );
}

export function StatusChip({ status }: { status: string | null }) {
  const map: Record<string, string> = {
    present: "bg-green-100 text-green-700",
    absent: "bg-red-100 text-red-600",
    late: "bg-amber-100 text-amber-600",
    paid: "bg-green-100 text-green-700",
    due: "bg-blue-100 text-blue-600",
    overdue: "bg-red-100 text-red-600",
  };
  const label = status ?? "unmarked";
  const cls = map[status ?? ""] ?? "bg-gray-100 text-gray-500";
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full capitalize ${cls}`}>
      <span className="w-1.5 h-1.5 rounded-full bg-current" />
      {label}
    </span>
  );
}

export function SectionCard({ title, action, children }: { title: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="card p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-bold text-sm uppercase tracking-wide text-ink-faint">{title}</h3>
        {action}
      </div>
      {children}
    </div>
  );
}
