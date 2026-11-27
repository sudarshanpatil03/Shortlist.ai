import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { z } from "zod";

const ProgressSchema = z.object({
  correct: z.boolean(),
});

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = ProgressSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const updated = await prisma.user.update({
    where: { id: user.id },
    data: {
      mcqStreak: parsed.data.correct ? { increment: 1 } : 0,
      ...(parsed.data.correct ? { xpPoints: { increment: 15 } } : {}),
    },
    select: { xpPoints: true, mcqStreak: true },
  });

  return NextResponse.json(updated);
}
