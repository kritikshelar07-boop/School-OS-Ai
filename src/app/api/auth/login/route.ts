import { NextRequest, NextResponse } from "next/server";
import { get } from "@/lib/db/client";
import { createSessionToken, setSessionCookie, verifyPassword } from "@/lib/auth";

type UserRow = {
  id: number;
  school_id: number;
  role: "student" | "parent" | "teacher" | "principal";
  name: string;
  email: string;
  password_hash: string;
};

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  if (!body?.email || !body?.password) {
    return NextResponse.json({ error: "Email and password are required." }, { status: 400 });
  }

  const user = get<UserRow>("SELECT * FROM users WHERE email = :email", {
    ":email": String(body.email).toLowerCase().trim(),
  });

  if (!user || !(await verifyPassword(body.password, user.password_hash))) {
    return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
  }

  const token = await createSessionToken({
    userId: user.id,
    schoolId: user.school_id,
    role: user.role,
    name: user.name,
  });
  await setSessionCookie(token);

  return NextResponse.json({ role: user.role, name: user.name });
}
