import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { RegisterSchema } from "@/lib/schemas";
import {
  attachSessionCookie,
  createSession,
  hashPassword,
} from "@/lib/auth";
import { checkRateLimit, getClientIdentifier } from "@/lib/rate-limit";

export async function POST(req: Request) {
  const clientId = getClientIdentifier(req);
  const rate = checkRateLimit(`auth-register:${clientId}`, 10, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: `Too many requests. Try again in ${rate.resetInSeconds}s.` },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const parsed = RegisterSchema.safeParse(body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0]?.message || "Invalid signup details.";
      return NextResponse.json({ error: firstIssue }, { status: 400 });
    }

    const { name, email, password, targetRole } = parsed.data;

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists. Please sign in." },
        { status: 409 }
      );
    }

    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash: hashPassword(password),
        targetRole,
        xpPoints: 0,
        mcqStreak: 0,
      },
      select: {
        id: true,
        email: true,
        name: true,
        targetRole: true,
        xpPoints: true,
        mcqStreak: true,
        createdAt: true,
      },
    });

    const rawToken = await createSession(user.id);
    const res = NextResponse.json({ user }, { status: 201 });
    return attachSessionCookie(res, rawToken);
  } catch (error) {
    console.error("[Register Error]", error);
    return NextResponse.json(
      { error: "Failed to create account. Please try again." },
      { status: 500 }
    );
  }
}
