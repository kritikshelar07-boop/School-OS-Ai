import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import AppShell from "@/components/AppShell";
import { StatCard, StatusChip, SectionCard } from "@/components/ui";
import {
  attendanceForStudent,
  attendancePercent,
  diaryForStudent,
  feesForStudent,
  homeworkForClass,
  studentBasics,
  timetableForClass,
} from "@/lib/queries";

const DAY_NAMES = ["", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default async function StudentPage() {
  const session = await getSession();
  if (!session || session.role !== "student") redirect("/login");

  const basics = studentBasics(session.userId);
  if (!basics) {
    return <div className="p-10">No student record found for this account.</div>;
  }

  const pct = attendancePercent(session.userId);
  const attendance = attendanceForStudent(session.userId, 8);
  const homework = homeworkForClass(basics.class_id, 5);
  const diary = diaryForStudent(session.userId, 5);
  const fees = feesForStudent(session.userId);
  const timetable = timetableForClass(basics.class_id);
  const today = new Date();
  const todaysClasses = timetable.filter((t) => t.day_of_week === (today.getDay() === 0 ? 7 : today.getDay()));

  return (
    <AppShell role="student" name={session.name} title={`Hi ${basics.name.split(" ")[0]} 👋`} subtitle={`Grade ${basics.grade}${basics.section} · Roll No. ${basics.roll_no ?? "-"}`}>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <StatCard label="Attendance" value={`${pct}%`} tone={pct >= 90 ? "good" : pct >= 75 ? "warn" : "bad"} />
        <StatCard label="Homework Pending" value={String(homework.length)} tone={homework.length > 0 ? "warn" : "good"} />
        <StatCard label="Fees Due" value={`₹${fees.filter(f => f.status !== "paid").reduce((s, f) => s + f.amount, 0).toLocaleString("en-IN")}`} tone="warn" />
        <StatCard label="Classes Today" value={String(todaysClasses.length)} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SectionCard title="Today's Timetable">
          {todaysClasses.length === 0 ? (
            <p className="text-sm text-ink-faint">No classes scheduled today.</p>
          ) : (
            <div className="space-y-2">
              {todaysClasses.map((t) => (
                <div key={t.period} className="flex justify-between items-center px-3 py-2.5 rounded-xl bg-[#F5F7FB]">
                  <div>
                    <div className="font-bold text-sm">{t.subject}</div>
                    <div className="text-xs text-ink-faint">{t.teacher_name}</div>
                  </div>
                  <div className="text-xs font-bold text-brand-blue">{t.start_time}</div>
                </div>
              ))}
            </div>
          )}
        </SectionCard>

        <SectionCard title="Homework Due">
          {homework.length === 0 ? (
            <p className="text-sm text-ink-faint">All caught up — no pending homework.</p>
          ) : (
            <div className="space-y-2">
              {homework.map((h) => (
                <div key={h.id} className="px-3 py-2.5 rounded-xl bg-[#F5F7FB]">
                  <div className="flex justify-between items-start">
                    <div className="font-bold text-sm">{h.title}</div>
                    <span className="text-[11px] font-bold text-ink-faint">{h.due_date}</span>
                  </div>
                  <div className="text-xs text-ink-faint mt-0.5">{h.subject}{h.description ? ` · ${h.description}` : ""}</div>
                </div>
              ))}
            </div>
          )}
        </SectionCard>

        <SectionCard title="Attendance History">
          <div className="space-y-1.5">
            {attendance.map((a) => (
              <div key={a.id} className="flex justify-between items-center py-1.5 border-b border-black/5 last:border-0">
                <span className="text-sm text-ink-soft">{a.date}</span>
                <StatusChip status={a.status} />
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard title="Digital Diary">
          {diary.length === 0 ? (
            <p className="text-sm text-ink-faint">No entries yet.</p>
          ) : (
            <div className="space-y-3">
              {diary.map((d) => (
                <div key={d.id} className="px-3 py-2.5 rounded-xl bg-[#F5F7FB]">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-[11px] font-bold uppercase text-brand-blue">{d.type}</span>
                    <span className="text-[11px] text-ink-faint">{d.created_at?.slice(0, 10)}</span>
                  </div>
                  <p className="text-sm">{d.message}</p>
                  {d.teacher_name && <p className="text-[11px] text-ink-faint mt-1">— {d.teacher_name}</p>}
                </div>
              ))}
            </div>
          )}
        </SectionCard>
      </div>
    </AppShell>
  );
}
