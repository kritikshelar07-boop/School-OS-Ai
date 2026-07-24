import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { studentBasics, teacherHomeroom, timetableForClass } from "@/lib/queries";

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let classId: number | null = null;
  if (session.role === "student") classId = studentBasics(session.userId)?.class_id ?? null;
  if (session.role === "teacher") classId = teacherHomeroom(session.userId)?.class_id ?? null;
  if (session.role === "parent") {
    const param = req.nextUrl.searchParams.get("studentId");
    if (param) {
      const basics = studentBasics(Number(param));
      if (basics?.parent_id === session.userId) classId = basics.class_id;
    }
  }
  if (!classId) return NextResponse.json({ items: [] });

  return NextResponse.json({ items: timetableForClass(classId) });
}
