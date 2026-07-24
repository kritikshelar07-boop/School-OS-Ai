import { NextRequest, NextResponse } from "next/server";
import { verifySessionToken, SESSION_COOKIE_NAME } from "@/lib/auth";

const ROLE_PATHS = ["student", "parent", "teacher", "principal"];

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const rolePath = ROLE_PATHS.find((r) => pathname === `/${r}` || pathname.startsWith(`/${r}/`));
  if (!rolePath) return NextResponse.next();

  const token = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = token ? await verifySessionToken(token) : null;

  if (!session) {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }
  if (session.role !== rolePath) {
    const url = req.nextUrl.clone();
    url.pathname = `/${session.role}`;
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/student/:path*", "/parent/:path*", "/teacher/:path*", "/principal/:path*"],
};
