import { NextResponse } from "next/server";
import {
  McqGenerateRequestSchema,
  McqGenerateResponseSchema,
  type McqQuestionItem,
} from "@/lib/schemas";
import { buildMcqGeneratorPrompt } from "@/lib/prompts";
import { generateStructuredJson } from "@/lib/ai";
import { SEED_MCQS } from "@/lib/presets";
import { checkRateLimit, getClientIdentifier } from "@/lib/rate-limit";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";

function buildCuratedSubset(
  category: McqQuestionItem["category"],
  difficulty: McqQuestionItem["difficulty"],
  count: number
): McqQuestionItem[] {
  const sameCategory = SEED_MCQS.filter((q) => q.category === category);
  const sameDiff = sameCategory.filter((q) => q.difficulty === difficulty);
  const pool =
    sameDiff.length >= 2
      ? [...sameDiff, ...sameCategory, ...SEED_MCQS]
      : [...sameCategory, ...SEED_MCQS];

  const unique: McqQuestionItem[] = [];
  const seen = new Set<string>();
  for (const item of pool) {
    if (!seen.has(item.question)) {
      seen.add(item.question);
      unique.push({
        ...item,
        id: `curated-${Date.now()}-${unique.length}`,
      });
    }
    if (unique.length >= count) break;
  }
  return unique;
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Authentication required. Please sign in." },
      { status: 401 }
    );
  }

  const rate = checkRateLimit(
    `mcq-gen:${user.id}:${getClientIdentifier(req)}`,
    15,
    60_000
  );
  if (!rate.allowed) {
    return NextResponse.json(
      { error: `Rate limit exceeded. Try again in ${rate.resetInSeconds}s.` },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const parsed = McqGenerateRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid MCQ generation parameters", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { category, difficulty, count } = parsed.data;
    const prompt = buildMcqGeneratorPrompt({ category, difficulty, count });

    const aiResponse = await generateStructuredJson({
      system: prompt.system,
      user: prompt.user,
      schema: McqGenerateResponseSchema,
      temperature: 0.6,
    });

    if (aiResponse && aiResponse.questions.length > 0) {
      const created = await Promise.all(
        aiResponse.questions.map((q) =>
          prisma.mcqQuestion.create({
            data: {
              category: q.category,
              difficulty: q.difficulty,
              question: q.question,
              codeSnippet: q.codeSnippet ?? null,
              options: q.options,
              correctIndex: q.correctIndex,
              explanation: q.explanation,
            },
          })
        )
      );

      return NextResponse.json({
        questions: created,
        source: "ai",
      });
    }

    const fallback = buildCuratedSubset(category, difficulty, count);
    return NextResponse.json({
      questions: fallback,
      source: "curated",
    });
  } catch (error) {
    console.error("[MCQ Generate Error]", error);
    return NextResponse.json(
      { error: "Failed to generate MCQ set." },
      { status: 500 }
    );
  }
}
