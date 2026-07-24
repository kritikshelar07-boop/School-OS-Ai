"use client";

import { useEffect, useState } from "react";
import AppShell from "@/components/AppShell";
import { StatCard, StatusChip, SectionCard } from "@/components/ui";

type Child = { user_id: number; name: string; grade: string; section: string; attendancePct: number };

export default function ParentPageClient({ name }: { name: string }) {
  const [children, setChildren] = useState<Child[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [homework, setHomework] = useState<any[]>([]);
  const [diary, setDiary] = useState<any[]>([]);
  const [fees, setFees] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/parent/children")
      .then((r) => r.json())
      .then((d) => {
        setChildren(d.children || []);
        if (d.children?.length) setSelected(d.children[0].user_id);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!selected) return;
    fetch(`/api/homework?studentId=${selected}`).then((r) => r.json()).then((d) => setHomework(d.items || []));
    fetch(`/api/diary?studentId=${selected}`).then((r) => r.json()).then((d) => setDiary(d.items || []));
    fetch(`/api/fees?studentId=${selected}`).then((r) => r.json()).then((d) => setFees(d.items || []));
  }, [selected]);

  const child = children.find((c) => c.user_id === selected);
  const feeDue = fees.filter((f) => f.status !== "paid").reduce((s, f) => s + f.amount, 0);

  return (
    <AppShell role="parent" name={name} title="Overview" subtitle="Everything about your child, in one place.">
      {loading ? (
        <p className="text-ink-faint text-sm">Loading...</p>
      ) : children.length === 0 ? (
        <p className="text-ink-faint text-sm">No linked children found on this account.</p>
      ) : (
        <>
          {children.length > 1 && (
            <div className="flex gap-2 mb-6">
              {children.map((c) => (
                <button
                  key={c.user_id}
                  onClick={() => setSelected(c.user_id)}
                  className={`px-4 py-2 rounded-full text-sm font-bold border transition ${
                    selected === c.user_id
                      ? "brand-gradient text-white border-transparent"
                      : "bg-white border-black/10 text-ink-soft"
                  }`}
                >
                  {c.name}
                </button>
              ))}
            </div>
          )}

          {child && (
            <>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                <StatCard label="Attendance" value={`${child.attendancePct}%`} tone={child.attendancePct >= 90 ? "good" : "warn"} />
                <StatCard label="Fee Due" value={`₹${feeDue.toLocaleString("en-IN")}`} tone={feeDue > 0 ? "warn" : "good"} />
                <StatCard label="Pending Homework" value={String(homework.length)} />
                <StatCard label="Class" value={`${child.grade}${child.section}`} />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <SectionCard title="Fees">
                  <div className="space-y-2">
                    {fees.map((f) => (
                      <div key={f.id} className="flex justify-between items-center px-3 py-2.5 rounded-xl bg-[#F5F7FB]">
                        <div>
                          <div className="font-bold text-sm">{f.term}</div>
                          <div className="text-xs text-ink-faint">Due {f.due_date} · ₹{f.amount.toLocaleString("en-IN")}</div>
                        </div>
                        <StatusChip status={f.status} />
                      </div>
                    ))}
                  </div>
                </SectionCard>

                <SectionCard title="Homework">
                  {homework.length === 0 ? (
                    <p className="text-sm text-ink-faint">Nothing pending.</p>
                  ) : (
                    <div className="space-y-2">
                      {homework.map((h) => (
                        <div key={h.id} className="px-3 py-2.5 rounded-xl bg-[#F5F7FB]">
                          <div className="flex justify-between">
                            <span className="font-bold text-sm">{h.title}</span>
                            <span className="text-[11px] font-bold text-ink-faint">{h.due_date}</span>
                          </div>
                          <div className="text-xs text-ink-faint">{h.subject}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </SectionCard>

                <SectionCard title="Digital Diary" >
                  {diary.length === 0 ? (
                    <p className="text-sm text-ink-faint">No entries yet.</p>
                  ) : (
                    <div className="space-y-3">
                      {diary.map((d) => (
                        <div key={d.id} className="px-3 py-2.5 rounded-xl bg-[#F5F7FB]">
                          <span className="text-[11px] font-bold uppercase text-brand-blue">{d.type}</span>
                          <p className="text-sm mt-1">{d.message}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </SectionCard>
              </div>
            </>
          )}
        </>
      )}
    </AppShell>
  );
}
