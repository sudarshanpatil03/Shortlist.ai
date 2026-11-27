import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { LoginSchema } from "@/lib/schemas";
import {
  attachSessionCookie,
  createSession,
  verifyPassword,
} from "@/lib/auth";
import { checkRateLimit, getClientIdentifier } from "@/lib/rate-limit";

export async function POST(req: Request) {
  const clientId = getClientIdentifier(req);
  const rate = checkRateLimit(`auth-login:${clientId}`, 15, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: `Too many login attempts. Try again in ${rate.resetInSeconds}s.` },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const parsed = LoginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please enter a valid email and password." },
        { status: 400 }
      );
    }

    const { email, password } = parsed.data;
    const userRecord = await prisma.user.findUnique({ where: { email } });

    if (!userRecord || !verifyPassword(password, userRecord.passwordHash)) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const rawToken = await createSession(userRecord.id);
    const res = NextResponse.json({
      user: {
        id: userRecord.id,
        email: userRecord.email,
        name: userRecord.name,
        targetRole: userRecord.targetRole,
        xpPoints: userRecord.xpPoints,
        mcqStreak: userRecord.mcqStreak,
        createdAt: userRecord.createdAt,
      },
    });
    return attachSessionCookie(res, rawToken);
  } catch (error) {
    console.error("[Login Error]", error);
    return NextResponse.json(
      { error: "Authentication failed. Please try again." },
      { status: 500 }
    );
  }
}
