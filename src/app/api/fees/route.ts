import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { feesForStudent, studentBasics } from "@/lib/queries";

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let studentId: number | null = null;
  if (session.role === "student") studentId = session.userId;
  if (session.role === "parent") {
    const param = req.nextUrl.searchParams.get("studentId");
    if (param) {
      const basics = studentBasics(Number(param));
      if (basics?.parent_id === session.userId) studentId = basics.user_id;
    }
  }
  if (!studentId) return NextResponse.json({ items: [] });

  return NextResponse.json({ items: feesForStudent(studentId) });
}
