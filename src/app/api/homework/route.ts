import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { run } from "@/lib/db/client";
import { homeworkForClass, studentBasics, teacherHomeroom } from "@/lib/queries";

async function resolveClassId(
  session: NonNullable<Awaited<ReturnType<typeof getSession>>>,
  studentIdParam: string | null
) {
  if (session.role === "student") {
    return studentBasics(session.userId)?.class_id ?? null;
  }
  if (session.role === "teacher") {
    return teacherHomeroom(session.userId)?.class_id ?? null;
  }
  if (session.role === "parent" && studentIdParam) {
    const basics = studentBasics(Number(studentIdParam));
    if (basics?.parent_id === session.userId) return basics.class_id;
  }
  return null;
}

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const studentIdParam = req.nextUrl.searchParams.get("studentId");
  const classId = await resolveClassId(session, studentIdParam);
  if (!classId) return NextResponse.json({ items: [] });

  return NextResponse.json({ items: homeworkForClass(classId) });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "teacher") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await req.json().catch(() => null);
  const { subject, title, description, dueDate } = body || {};
  if (!subject || !title || !dueDate) {
    return NextResponse.json({ error: "subject, title, and dueDate are required." }, { status: 400 });
  }
  const homeroom = teacherHomeroom(session.userId);
  if (!homeroom) return NextResponse.json({ error: "No homeroom assigned" }, { status: 404 });

  run(
    `INSERT INTO homework (class_id, subject, title, description, due_date, created_by)
     VALUES (:cid,:subject,:title,:description,:due,:by)`,
    {
      ":cid": homeroom.class_id,
      ":subject": subject,
      ":title": title,
      ":description": description ?? null,
      ":due": dueDate,
      ":by": session.userId,
    }
  );

  return NextResponse.json({ ok: true });
}
