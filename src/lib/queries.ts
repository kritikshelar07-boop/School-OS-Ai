import { all, get } from "./db/client";

export type AttendanceRow = { id: number; date: string; status: string };
export type HomeworkRow = { id: number; subject: string; title: string; description: string | null; due_date: string };
export type DiaryRow = { id: number; type: string; message: string; created_at: string; acknowledged: number; teacher_name: string | null };
export type FeeRow = { id: number; term: string; amount: number; due_date: string; status: string };
export type TimetableRow = { day_of_week: number; period: number; subject: string; start_time: string; end_time: string; teacher_name: string | null };

export function attendanceForStudent(studentId: number, limit = 15): AttendanceRow[] {
  return all(
    "SELECT id, date, status FROM attendance WHERE student_id = :sid ORDER BY date DESC LIMIT :limit",
    { ":sid": studentId, ":limit": limit }
  );
}

export function attendancePercent(studentId: number): number {
  const row = get<{ total: number; present: number }>(
    `SELECT COUNT(*) as total,
            SUM(CASE WHEN status IN ('present','late') THEN 1 ELSE 0 END) as present
     FROM attendance WHERE student_id = :sid`,
    { ":sid": studentId }
  );
  if (!row || !row.total) return 0;
  return Math.round((row.present / row.total) * 100);
}

export function homeworkForClass(classId: number, limit = 10): HomeworkRow[] {
  return all(
    `SELECT id, subject, title, description, due_date FROM homework
     WHERE class_id = :cid ORDER BY due_date ASC LIMIT :limit`,
    { ":cid": classId, ":limit": limit }
  );
}

export function diaryForStudent(studentId: number, limit = 20): DiaryRow[] {
  return all(
    `SELECT d.id, d.type, d.message, d.created_at, d.acknowledged, u.name as teacher_name
     FROM diary_entries d LEFT JOIN users u ON u.id = d.created_by
     WHERE d.student_id = :sid ORDER BY d.created_at DESC LIMIT :limit`,
    { ":sid": studentId, ":limit": limit }
  );
}

export function feesForStudent(studentId: number): FeeRow[] {
  return all(
    "SELECT id, term, amount, due_date, status FROM fees WHERE student_id = :sid ORDER BY due_date ASC",
    { ":sid": studentId }
  );
}

export function timetableForClass(classId: number): TimetableRow[] {
  return all(
    `SELECT t.day_of_week, t.period, t.subject, t.start_time, t.end_time, u.name as teacher_name
     FROM timetable t LEFT JOIN users u ON u.id = t.teacher_id
     WHERE t.class_id = :cid ORDER BY t.day_of_week, t.period`,
    { ":cid": classId }
  );
}

export function studentBasics(studentId: number) {
  return get<{ user_id: number; name: string; class_id: number; grade: string; section: string; parent_id: number | null; roll_no: number | null }>(
    `SELECT s.user_id, u.name, s.class_id, c.grade, c.section, s.parent_id, s.roll_no
     FROM students s
     JOIN users u ON u.id = s.user_id
     JOIN classes c ON c.id = s.class_id
     WHERE s.user_id = :sid`,
    { ":sid": studentId }
  );
}

export function childrenForParent(parentId: number) {
  return all<{ user_id: number; name: string; class_id: number; grade: string; section: string }>(
    `SELECT s.user_id, u.name, s.class_id, c.grade, c.section
     FROM students s
     JOIN users u ON u.id = s.user_id
     JOIN classes c ON c.id = s.class_id
     WHERE s.parent_id = :pid`,
    { ":pid": parentId }
  );
}

export function teacherHomeroom(teacherId: number) {
  return get<{ class_id: number; subject: string; grade: string; section: string }>(
    `SELECT t.class_id, t.subject, c.grade, c.section
     FROM teachers t JOIN classes c ON c.id = t.class_id
     WHERE t.user_id = :tid`,
    { ":tid": teacherId }
  );
}

export function studentsInClass(classId: number) {
  return all<{ user_id: number; name: string; roll_no: number | null }>(
    `SELECT s.user_id, u.name, s.roll_no FROM students s
     JOIN users u ON u.id = s.user_id
     WHERE s.class_id = :cid ORDER BY s.roll_no`,
    { ":cid": classId }
  );
}

export function attendanceForClassOnDate(classId: number, date: string) {
  return all<{ student_id: number; name: string; roll_no: number | null; status: string | null }>(
    `SELECT s.user_id as student_id, u.name, s.roll_no, a.status
     FROM students s
     JOIN users u ON u.id = s.user_id
     LEFT JOIN attendance a ON a.student_id = s.user_id AND a.date = :date
     WHERE s.class_id = :cid
     ORDER BY s.roll_no`,
    { ":cid": classId, ":date": date }
  );
}

export function principalOverview(schoolId: number) {
  const attendance = get<{ pct: number }>(
    `SELECT ROUND(100.0 * SUM(CASE WHEN a.status IN ('present','late') THEN 1 ELSE 0 END) / COUNT(*), 1) as pct
     FROM attendance a JOIN users u ON u.id = a.student_id
     WHERE u.school_id = :s`,
    { ":s": schoolId }
  );
  const fees = get<{ collected: number; due: number }>(
    `SELECT SUM(CASE WHEN f.status='paid' THEN f.amount ELSE 0 END) as collected,
            SUM(CASE WHEN f.status!='paid' THEN f.amount ELSE 0 END) as due
     FROM fees f JOIN users u ON u.id = f.student_id
     WHERE u.school_id = :s`,
    { ":s": schoolId }
  );
  const counts = get<{ students: number; teachers: number; classes: number }>(
    `SELECT
       (SELECT COUNT(*) FROM users WHERE school_id = :s AND role='student') as students,
       (SELECT COUNT(*) FROM users WHERE school_id = :s AND role='teacher') as teachers,
       (SELECT COUNT(*) FROM classes WHERE school_id = :s) as classes`,
    { ":s": schoolId }
  );
  const roster = all<{ name: string; grade: string; section: string; pct: number | null }>(
    `SELECT u.name, c.grade, c.section,
            ROUND(100.0 * SUM(CASE WHEN a.status IN ('present','late') THEN 1 ELSE 0 END) / NULLIF(COUNT(a.id),0), 0) as pct
     FROM students s
     JOIN users u ON u.id = s.user_id
     JOIN classes c ON c.id = s.class_id
     LEFT JOIN attendance a ON a.student_id = s.user_id
     WHERE u.school_id = :s
     GROUP BY s.user_id`,
    { ":s": schoolId }
  );
  return {
    attendancePct: attendance?.pct ?? 0,
    fees: { collected: fees?.collected ?? 0, due: fees?.due ?? 0 },
    counts: { students: counts?.students ?? 0, teachers: counts?.teachers ?? 0, classes: counts?.classes ?? 0 },
    roster,
  };
}
