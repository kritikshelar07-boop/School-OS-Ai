import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { run, get } from "@/lib/db/client";
import { diaryForStudent, studentBasics, teacherHomeroom } from "@/lib/queries";

async function resolveStudentId(
  session: NonNullable<Awaited<ReturnType<typeof getSession>>>,
  studentIdParam: string | null
) {
  if (session.role === "student") return session.userId;
  if (session.role === "parent" && studentIdParam) {
    const basics = studentBasics(Number(studentIdParam));
    if (basics?.parent_id === session.userId) return basics.user_id;
  }
  return null;
}

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const studentIdParam = req.nextUrl.searchParams.get("studentId");
  const studentId = await resolveStudentId(session, studentIdParam);
  if (!studentId) return NextResponse.json({ items: [] });

  return NextResponse.json({ items: diaryForStudent(studentId) });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "teacher") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await req.json().catch(() => null);
  const { studentId, type, message } = body || {};
  if (!studentId || !type || !message) {
    return NextResponse.json({ error: "studentId, type, and message are required." }, { status: 400 });
  }
  const homeroom = teacherHomeroom(session.userId);
  const belongs = get("SELECT 1 as ok FROM students WHERE user_id = :sid AND class_id = :cid", {
    ":sid": studentId,
    ":cid": homeroom?.class_id,
  });
  if (!belongs) return NextResponse.json({ error: "Student not in your class." }, { status: 403 });

  run(
    `INSERT INTO diary_entries (student_id, type, message, created_by) VALUES (:sid,:type,:msg,:by)`,
    { ":sid": studentId, ":type": type, ":msg": message, ":by": session.userId }
  );
  return NextResponse.json({ ok: true });
}
