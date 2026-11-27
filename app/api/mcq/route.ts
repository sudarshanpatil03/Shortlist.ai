import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { SEED_MCQS } from "@/lib/presets";

export async function GET(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Authentication required. Please sign in." },
      { status: 401 }
    );
  }

  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category");
  const difficulty = searchParams.get("difficulty");

  const dbQuestions = await prisma.mcqQuestion.findMany({
    where: {
      ...(category && category !== "All" ? { category } : {}),
      ...(difficulty && difficulty !== "All" ? { difficulty } : {}),
    },
    orderBy: { createdAt: "desc" },
  });

  if (dbQuestions.length > 0) {
    return NextResponse.json({
      questions: dbQuestions,
      source: "database",
    });
  }

  const filtered = SEED_MCQS.filter((q) => {
    const catMatch = !category || category === "All" || q.category === category;
    const diffMatch =
      !difficulty || difficulty === "All" || q.difficulty === difficulty;
    return catMatch && diffMatch;
  }).map((q, idx) => ({
    ...q,
    id: `seed-mcq-${idx + 1}`,
  }));

  return NextResponse.json({
    questions: filtered,
    source: "curated",
  });
}
