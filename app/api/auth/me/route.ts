import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ user: null }, { status: 200 });
  }

  const [latestResume, latestScan, acceptedSubs] = await Promise.all([
    prisma.resume.findFirst({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      select: { id: true, fileName: true, parsedText: true },
    }),
    prisma.atsScan.findFirst({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        jobTitle: true,
        jobDescription: true,
        tone: true,
        analysisJson: true,
      },
    }),
    prisma.codeSubmission.findMany({
      where: { userId: user.id, status: "Accepted" },
      select: { problem: { select: { slug: true } } },
    }),
  ]);

  const solvedSlugs = Array.from(
    new Set(acceptedSubs.map((s) => s.problem.slug))
  );

  return NextResponse.json({
    user,
    latestResume,
    latestScan,
    solvedSlugs,
  });
}
