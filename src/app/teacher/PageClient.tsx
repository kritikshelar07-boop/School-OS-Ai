"use client";

import { useEffect, useState } from "react";
import AppShell from "@/components/AppShell";
import { StatCard, StatusChip, SectionCard } from "@/components/ui";

type RosterRow = { student_id: number; name: string; roll_no: number | null; status: string | null };

const today = new Date().toISOString().slice(0, 10);
const STATUSES: Array<"present" | "late" | "absent"> = ["present", "late", "absent"];

export default function TeacherPageClient({ name, classLabel }: { name: string; classLabel: string }) {
  const [roster, setRoster] = useState<RosterRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [hwForm, setHwForm] = useState({ subject: "", title: "", description: "", dueDate: "" });
  const [hwStatus, setHwStatus] = useState<string | null>(null);
  const [diaryForm, setDiaryForm] = useState({ studentId: "", type: "note", message: "" });
  const [diaryStatus, setDiaryStatus] = useState<string | null>(null);

  function loadRoster() {
    setLoading(true);
    fetch(`/api/attendance?date=${today}`)
      .then((r) => r.json())
      .then((d) => setRoster(d.roster || []))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    loadRoster();
  }, []);

  async function markAttendance(studentId: number, status: string) {
    setRoster((prev) => prev.map((r) => (r.student_id === studentId ? { ...r, status } : r)));
    await fetch("/api/attendance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ studentId, date: today, status }),
    });
  }

  const presentCount = roster.filter((r) => r.status === "present" || r.status === "late").length;

  async function submitHomework(e: React.FormEvent) {
    e.preventDefault();
    setHwStatus("Saving...");
    const res = await fetch("/api/homework", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(hwForm),
    });
    setHwStatus(res.ok ? "Posted to class ✓" : "Failed to post.");
    if (res.ok) setHwForm({ subject: "", title: "", description: "", dueDate: "" });
  }

  async function submitDiary(e: React.FormEvent) {
    e.preventDefault();
    setDiaryStatus("Saving...");
    const res = await fetch("/api/diary", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...diaryForm, studentId: Number(diaryForm.studentId) }),
    });
    setDiaryStatus(res.ok ? "Entry added ✓" : "Failed to add entry.");
    if (res.ok) setDiaryForm({ studentId: "", type: "note", message: "" });
  }

  return (
    <AppShell role="teacher" name={name} title={`Grade ${classLabel}`} subtitle="Your homeroom, at a glance.">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <StatCard label="Present Today" value={`${presentCount}/${roster.length}`} tone={presentCount === roster.length ? "good" : "warn"} />
        <StatCard label="Unmarked" value={String(roster.filter((r) => !r.status).length)} tone="warn" />
        <StatCard label="Class Size" value={String(roster.length)} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SectionCard title={`Take Attendance — ${today}`}>
          {loading ? (
            <p className="text-sm text-ink-faint">Loading roster...</p>
          ) : (
            <div className="space-y-1.5 max-h-[420px] overflow-y-auto">
              {roster.map((r) => (
                <div key={r.student_id} className="flex items-center justify-between py-2 border-b border-black/5 last:border-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-ink-faint w-6">#{r.roll_no}</span>
                    <span className="text-sm font-semibold">{r.name}</span>
                  </div>
                  <div className="flex gap-1">
                    {STATUSES.map((s) => (
                      <button
                        key={s}
                        onClick={() => markAttendance(r.student_id, s)}
                        className={`text-[11px] font-bold px-2.5 py-1 rounded-full capitalize transition ${
                          r.status === s
                            ? s === "present"
                              ? "bg-green-500 text-white"
                              : s === "late"
                              ? "bg-amber-500 text-white"
                              : "bg-red-500 text-white"
                            : "bg-[#F5F7FB] text-ink-faint hover:bg-black/5"
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </SectionCard>

        <div className="space-y-6">
          <SectionCard title="Post Homework">
            <form onSubmit={submitHomework} className="space-y-2.5">
              <input required placeholder="Subject" value={hwForm.subject} onChange={(e) => setHwForm({ ...hwForm, subject: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-black/10 text-sm" />
              <input required placeholder="Title" value={hwForm.title} onChange={(e) => setHwForm({ ...hwForm, title: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-black/10 text-sm" />
              <textarea placeholder="Description (optional)" value={hwForm.description} onChange={(e) => setHwForm({ ...hwForm, description: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-black/10 text-sm" rows={2} />
              <input required type="date" value={hwForm.dueDate} onChange={(e) => setHwForm({ ...hwForm, dueDate: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-black/10 text-sm" />
              <button className="brand-gradient text-white font-bold text-sm py-2.5 rounded-full w-full">Post to Class</button>
              {hwStatus && <p className="text-xs text-ink-faint">{hwStatus}</p>}
            </form>
          </SectionCard>

          <SectionCard title="Add Diary Entry">
            <form onSubmit={submitDiary} className="space-y-2.5">
              <select required value={diaryForm.studentId} onChange={(e) => setDiaryForm({ ...diaryForm, studentId: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-black/10 text-sm">
                <option value="">Select student</option>
                {roster.map((r) => (
                  <option key={r.student_id} value={r.student_id}>{r.name}</option>
                ))}
              </select>
              <select value={diaryForm.type} onChange={(e) => setDiaryForm({ ...diaryForm, type: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-black/10 text-sm">
                <option value="note">Note</option>
                <option value="appreciation">Appreciation</option>
                <option value="complaint">Complaint</option>
                <option value="behaviour">Behaviour</option>
              </select>
              <textarea required placeholder="Message" value={diaryForm.message} onChange={(e) => setDiaryForm({ ...diaryForm, message: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-black/10 text-sm" rows={2} />
              <button className="brand-gradient text-white font-bold text-sm py-2.5 rounded-full w-full">Add Entry</button>
              {diaryStatus && <p className="text-xs text-ink-faint">{diaryStatus}</p>}
            </form>
          </SectionCard>
        </div>
      </div>
    </AppShell>
  );
}
