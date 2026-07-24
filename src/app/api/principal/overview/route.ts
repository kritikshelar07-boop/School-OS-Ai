import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { principalOverview } from "@/lib/queries";

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "principal") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json(principalOverview(session.schoolId));
}
