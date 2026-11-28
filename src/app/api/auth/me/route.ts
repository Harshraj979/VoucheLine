import { NextRequest, NextResponse } from "next/server";
import { verifyToken, COOKIE_NAME } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const token = req.cookies.get(COOKIE_NAME)?.value;
  if (!token) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  try {
    const payload = await verifyToken(token);
    return NextResponse.json({ name: payload.name, email: payload.email });
  } catch {
    return NextResponse.json({ error: "Invalid session" }, { status: 401 });
  }
}
