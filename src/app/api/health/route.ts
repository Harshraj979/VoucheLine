import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// Read-only liveness probe: no seeding, no writes, no error internals.
// (Public in middleware — it must work for uptime monitors without a session.)
export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Health check failed", err);
    return NextResponse.json({ ok: false }, { status: 503 });
  }
}
