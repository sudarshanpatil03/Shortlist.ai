import { NextResponse } from "next/server";
import { CodeExecuteRequestSchema, TestCaseSchema } from "@/lib/schemas";
import { executeTestCases } from "@/lib/code-runner";
import { checkRateLimit, getClientIdentifier } from "@/lib/rate-limit";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { z } from "zod";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Authentication required. Please sign in." },
      { status: 401 }
    );
  }

  const rate = checkRateLimit(
    `code-exec:${user.id}:${getClientIdentifier(req)}`,
    30,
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
    const parsed = CodeExecuteRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid code execution payload", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { problemId, language, code, mode } = parsed.data;

    const dbProblem = await prisma.codingProblem.findFirst({
      where: { OR: [{ id: problemId }, { slug: problemId }] },
    });

    if (!dbProblem) {
      return NextResponse.json(
        { error: "Coding problem not found." },
        { status: 404 }
      );
    }

    const allCases = z.array(TestCaseSchema).parse(dbProblem.testCasesJson);
    const casesToRun =
      mode === "sample" ? allCases.filter((tc) => !tc.isHidden) : allCases;

    const execution = await executeTestCases({
      language,
      code,
      testCases: casesToRun.length > 0 ? casesToRun : allCases.slice(0, 2),
    });

    if (mode === "submit") {
      const priorAccepted = await prisma.codeSubmission.findFirst({
        where: { userId: user.id, problemId: dbProblem.id, status: "Accepted" },
      });

      await prisma.codeSubmission.create({
        data: {
          userId: user.id,
          problemId: dbProblem.id,
          language,
          code,
          status: execution.status,
          passedTests: execution.passedTests,
          totalTests: execution.totalTests,
          executionTimeMs: execution.executionTimeMs,
        },
      });

      if (execution.status === "Accepted" && !priorAccepted) {
        await prisma.user.update({
          where: { id: user.id },
          data: { xpPoints: { increment: 50 } },
        });
      }
    }

    return NextResponse.json(execution);
  } catch (error) {
    console.error("[Code Execute Error]", error);
    return NextResponse.json(
      { error: "Failed to execute code against test cases." },
      { status: 500 }
    );
  }
}
