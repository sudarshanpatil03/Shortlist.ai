import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Authentication required. Please sign in." },
      { status: 401 }
    );
  }

  const { searchParams } = new URL(req.url);
  const difficulty = searchParams.get("difficulty");
  const tag = searchParams.get("tag");

  const problems = await prisma.codingProblem.findMany({
    where: {
      ...(difficulty && difficulty !== "All" ? { difficulty } : {}),
    },
    orderBy: { createdAt: "asc" },
  });

  const subs = await prisma.codeSubmission.findMany({
    where: { userId: user.id, status: "Accepted" },
    select: { problemId: true },
  });
  const solvedIds = Array.from(new Set(subs.map((s) => s.problemId)));

  const filtered =
    tag && tag !== "All"
      ? problems.filter((p) => p.tags.includes(tag))
      : problems;

  return NextResponse.json({
    problems: filtered,
    solvedIds,
  });
}
