import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { signToken, COOKIE_NAME } from "@/lib/auth";
import { createHash } from "crypto";

// shortcut: sha256 for password hashing; use bcrypt in production
function sha256(s: string) {
  return createHash("sha256").update(s).digest("hex");
}

async function ensureDefaultUser() {
  const count = await prisma.user.count();
  if (count === 0) {
    await prisma.user.create({
      data: {
        email: "admin@vouchline.local",
        passwordHash: sha256("admin1234"),
        name: "Admin",
      },
    });
  }
}

export async function POST(req: NextRequest) {
  try {
    await ensureDefaultUser();
    const { email, password } = (await req.json()) as {
      email?: string;
      password?: string;
    };

    if (!email?.trim() || !password) {
      return NextResponse.json({ error: "Email and password are required." }, { status: 400 });
    }

    const user = await prisma.user.findUnique({ where: { email: email.trim().toLowerCase() } });
    if (!user || user.passwordHash !== sha256(password)) {
      return NextResponse.json({ error: "Incorrect email or password." }, { status: 401 });
    }

    const token = await signToken({ sub: String(user.id), email: user.email, name: user.name });

    const res = NextResponse.json({ name: user.name, email: user.email });
    res.cookies.set(COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 8, // 8h
      secure: process.env.NODE_ENV === "production",
    });
    return res;
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Login failed" },
      { status: 500 }
    );
  }
}
