import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";

export async function GET(req: NextRequest) {
  // requireAuth verifies the token AND that the user still exists in the DB.
  const user = await requireAuth(req);
  if (!user) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  return NextResponse.json({ name: user.name, email: user.email });
}
