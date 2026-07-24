import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { run, get } from "@/lib/db/client";
import { attendanceForClassOnDate, teacherHomeroom } from "@/lib/queries";

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "teacher") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const date = req.nextUrl.searchParams.get("date") || new Date().toISOString().slice(0, 10);
  const homeroom = teacherHomeroom(session.userId);
  if (!homeroom) return NextResponse.json({ error: "No homeroom assigned" }, { status: 404 });

  const roster = attendanceForClassOnDate(homeroom.class_id, date);
  return NextResponse.json({ date, classLabel: `${homeroom.grade}${homeroom.section}`, roster });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "teacher") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await req.json().catch(() => null);
  const { studentId, date, status } = body || {};
  if (!studentId || !date || !["present", "absent", "late"].includes(status)) {
    return NextResponse.json({ error: "studentId, date, and a valid status are required." }, { status: 400 });
  }

  // Confirm the student belongs to this teacher's homeroom before allowing the write.
  const homeroom = teacherHomeroom(session.userId);
  const belongs = get(
    "SELECT 1 as ok FROM students WHERE user_id = :sid AND class_id = :cid",
    { ":sid": studentId, ":cid": homeroom?.class_id }
  );
  if (!belongs) return NextResponse.json({ error: "Student not in your class." }, { status: 403 });

  run(
    `INSERT INTO attendance (student_id, date, status, marked_by) VALUES (:sid,:date,:status,:by)
     ON CONFLICT(student_id, date) DO UPDATE SET status = excluded.status, marked_by = excluded.marked_by`,
    { ":sid": studentId, ":date": date, ":status": status, ":by": session.userId }
  );

  return NextResponse.json({ ok: true });
}
