import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { attendancePercent, childrenForParent } from "@/lib/queries";

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "parent") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const children = childrenForParent(session.userId).map((c) => ({
    ...c,
    attendancePct: attendancePercent(c.user_id),
  }));
  return NextResponse.json({ children });
}
