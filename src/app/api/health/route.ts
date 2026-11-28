import { NextResponse } from "next/server";
import { ensureDb } from "@/lib/db";

export async function GET() {
  try {
    const prisma = await ensureDb();
    await prisma.$queryRaw`SELECT 1`;
    return NextResponse.json({ ok: true, database: "postgresql", orm: "prisma" });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        database: "postgresql",
        orm: "prisma",
        error: err instanceof Error ? err.message : "Database connection failed",
      },
      { status: 503 }
    );
  }
}
