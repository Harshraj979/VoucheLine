import { NextRequest, NextResponse } from "next/server";
import { verifyToken, COOKIE_NAME } from "@/lib/auth";

<<<<<<< HEAD
const PUBLIC_PATHS = new Set(["/login", "/api/auth/login", "/api/auth/logout", "/api/health"]);
=======
export const runtime = "nodejs";

const PUBLIC = new Set(["/login", "/api/auth/login", "/api/health"]);
>>>>>>> 682e186bc7a2fddaabfb8ebf10985b9411758354

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (
    PUBLIC_PATHS.has(pathname) ||
    pathname.startsWith("/_next") ||
    pathname.startsWith("/favicon")
  ) {
    return NextResponse.next();
  }

  const token = req.cookies.get(COOKIE_NAME)?.value;
  if (!token) {
<<<<<<< HEAD
    if (pathname.startsWith("/api/")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
=======
    // API clients get JSON, pages get a redirect — never an HTML login
    // page in response to an API call.
    if (pathname.startsWith("/api/")) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
>>>>>>> 682e186bc7a2fddaabfb8ebf10985b9411758354
    }
    return NextResponse.redirect(new URL("/login", req.url));
  }

  try {
    await verifyToken(token);
    return NextResponse.next();
  } catch {
    if (pathname.startsWith("/api/")) {
<<<<<<< HEAD
      const res = NextResponse.json({ error: "Invalid or expired session" }, { status: 401 });
      res.cookies.delete(COOKIE_NAME);
      return res;
=======
      return NextResponse.json({ error: "Invalid session" }, { status: 401 });
>>>>>>> 682e186bc7a2fddaabfb8ebf10985b9411758354
    }
    const res = NextResponse.redirect(new URL("/login", req.url));
    res.cookies.delete(COOKIE_NAME);
    return res;
  }
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|_not-found).*)"],
};
