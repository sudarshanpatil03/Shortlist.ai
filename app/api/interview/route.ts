import { NextResponse } from "next/server";
import {
  InterviewScorecardSchema,
  InterviewTurnRequestSchema,
  type InterviewScorecard,
} from "@/lib/schemas";
import {
  buildInterviewScorecardPrompt,
  buildInterviewSystemPrompt,
} from "@/lib/prompts";
import { generateStructuredJson, streamConversationTurn } from "@/lib/ai";
import { computeDeterministicSignals } from "@/lib/ats-scorer";
import { checkRateLimit, getClientIdentifier } from "@/lib/rate-limit";
import { countFillerWords } from "@/lib/utils";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";

function buildDeterministicInterviewerReply(params: {
  action: "start" | "reply";
  resumeText: string;
  jobTitle: string;
  jobDescription: string;
  difficulty: string;
  topic: string;
  turnCount: number;
  userMessage?: string;
  codeSnippet?: string;
}): { reply: string; promptForCode: boolean; codeChallengePrompt?: string } {
  const signals = computeDeterministicSignals(
    params.resumeText || "",
    params.jobDescription || ""
  );
  const missingTop = signals.missingKeywords.slice(0, 2).join(" and ") || "Redis and Docker";
  const matchedTop = signals.matchedKeywords.slice(0, 2).join(" and ") || "React and Node.js";

  if (params.action === "start") {
    if (params.topic !== "Resume & JD Mixed") {
      return {
        reply: `Welcome to your ${params.difficulty}-level mock interview focused on ${params.topic} for ${params.jobTitle}. Let's dive right in: explain a core real-world trade-off in ${params.topic}, and walk me through how you would debug a production issue involving it.`,
        promptForCode: false,
      };
    }
    return {
      reply: `Welcome to your ${params.difficulty}-level interview for ${params.jobTitle}. I reviewed your resume—you have solid experience with ${matchedTop}, though the JD also emphasizes ${missingTop}. Let's start with your architecture depth: walk me through the hardest technical bottleneck you solved in your top project, and tell me how you measured the improvement.`,
      promptForCode: false,
    };
  }

  if (params.codeSnippet && params.codeSnippet.trim().length > 20) {
    return {
      reply: `Good start on the implementation. Let's analyze edge cases and complexity: what is the worst-case time and space complexity of your code if input size scales to 10^5, and how would you handle duplicate or empty inputs without extra memory allocations?`,
      promptForCode: false,
    };
  }

  if (params.turnCount === 1) {
    return {
      reply: `Got it—thanks for explaining that flow. Suppose traffic spikes 10x on your API in ${params.topic}: how would you introduce caching, indexing, or rate limiting so the system stays resilient?`,
      promptForCode: false,
    };
  }

  if (params.turnCount === 2) {
    return {
      reply: `Solid systems thinking. Now let's switch to a quick live coding round in the editor on the right. Write a function in your preferred language to find the Longest Substring Without Repeating Characters in O(n) time, and click "Submit Code to Interviewer" when ready.`,
      promptForCode: true,
      codeChallengePrompt:
        "Implement `lengthOfLongestSubstring(s)` in O(n) time using a sliding window and hash map.",
    };
  }

  return {
    reply: `Thanks for walking through that. One final scenario before we wrap up: if a production deployment suddenly causes p95 latency to jump from 120ms to 2.4s, what exact observability signals, database checks, and rollback steps do you execute in the first 5 minutes?`,
    promptForCode: false,
  };
}

function buildDeterministicScorecard(params: {
  history: Array<{ role: string; content: string; codeSnippet?: string | null }>;
  fillerTotal: number;
  fillerBreakdown: Record<string, number>;
}): InterviewScorecard {
  const userTurns = params.history.filter((m) => m.role === "user");
  const assistantTurns = params.history.filter((m) => m.role === "assistant");
  const avgLen =
    userTurns.reduce((sum, m) => sum + m.content.split(/\s+/).length, 0) /
    Math.max(1, userTurns.length);
  const submittedCode = userTurns.some(
    (m) => m.codeSnippet && m.codeSnippet.trim().length > 15
  );

  const technicalDepth = Math.min(92, Math.round(58 + avgLen * 0.45 + (submittedCode ? 14 : 0)));
  const communicationClarity = Math.max(
    48,
    Math.min(94, Math.round(82 - params.fillerTotal * 3 + Math.min(12, avgLen * 0.15)))
  );
  const problemSolving = Math.min(90, Math.round(62 + (submittedCode ? 18 : 6)));
  const overallScore = Math.round(
    technicalDepth * 0.4 + communicationClarity * 0.3 + problemSolving * 0.3
  );

  const hireSignal: InterviewScorecard["hireSignal"] =
    overallScore >= 82
      ? "Strong Hire"
      : overallScore >= 70
      ? "Hire"
      : overallScore >= 58
      ? "Lean Hire"
      : "No Hire";

  const comparisons = userTurns.slice(0, 4).map((turn, idx) => {
    const question =
      assistantTurns[idx]?.content ??
      "Walk through a core technical project and its scalability trade-offs.";
    const wordCount = turn.content.split(/\s+/).length;
    const score = Math.min(10, Math.max(4, Math.round(5 + wordCount / 14 + (turn.codeSnippet ? 2 : 0))));
    return {
      question,
      candidateAnswer:
        turn.content +
        (turn.codeSnippet
          ? `\n[Code submitted: ${turn.codeSnippet.slice(0, 120)}...]`
          : ""),
      score,
      feedback:
        wordCount < 20
          ? "Answer was too brief—expand with concrete metrics, trade-offs, and failure modes."
          : "Clear structure. Adding explicit latency/throughput numbers and complexity bounds will push this to a 10/10.",
      idealAnswer:
        "Start with the exact system constraints (QPS, p95 target, data size), explain why you chose the architecture/algorithm over alternatives, quantify the measurable improvement (e.g., 45% latency drop), and close with edge cases and monitoring.",
    };
  });

  return {
    overallScore,
    technicalDepth,
    communicationClarity,
    problemSolving,
    fillerWordCount: params.fillerTotal,
    fillerWordsBreakdown: params.fillerBreakdown,
    hireSignal,
    strengths: [
      "Engaged directly with topic-focused technical questions.",
      submittedCode
        ? "Demonstrated live coding fluency in the embedded editor."
        : "Maintained structured explanations under follow-up probing.",
    ],
    improvements: [
      "Quantify impact proactively (p95 latency, cache hit ratio, SQL query time).",
      params.fillerTotal > 2
        ? `Reduce spoken filler words (detected ${params.fillerTotal}, e.g., "um"/"like"/"basically") by pausing silently for 1 second before answering.`
        : "Explicitly state time/space complexity before writing code.",
    ],
    questionComparisons: comparisons,
  };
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
    `interview:${user.id}:${getClientIdentifier(req)}`,
    40,
    60_000
  );
  if (!rate.allowed) {
    return NextResponse.json(
      { error: `Rate limit exceeded. Try again in ${rate.resetInSeconds}s.` },
      { status: 429 }
    );
  }

  try {
    const raw = await req.json();
    const parsed = InterviewTurnRequestSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid interview request payload", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const input = parsed.data;

    if (input.action === "finish") {
      const candidateText = input.history
        .filter((m) => m.role === "user")
        .map((m) => m.content)
        .join(" ");
      const fillerStats = countFillerWords(candidateText);

      const transcriptText = input.history
        .map(
          (m) =>
            `${m.role.toUpperCase()}: ${m.content}${
              m.codeSnippet ? `\n[CODE (${m.language || "text"})]:\n${m.codeSnippet}` : ""
            }`
        )
        .join("\n\n");

      const prompt = buildInterviewScorecardPrompt({
        jobTitle: input.jobTitle,
        difficulty: input.difficulty,
        transcriptText,
        fillerTotal: fillerStats.total,
      });

      const aiScorecard = await generateStructuredJson({
        system: prompt.system,
        user: prompt.user,
        schema: InterviewScorecardSchema,
        temperature: 0.25,
      });

      const scorecard: InterviewScorecard = aiScorecard
        ? {
            ...aiScorecard,
            fillerWordCount: fillerStats.total,
            fillerWordsBreakdown: fillerStats.breakdown,
          }
        : buildDeterministicScorecard({
            history: input.history,
            fillerTotal: fillerStats.total,
            fillerBreakdown: fillerStats.breakdown,
          });

      if (input.interviewId) {
        await prisma.interview
          .updateMany({
            where: { id: input.interviewId, userId: user.id },
            data: {
              status: "completed",
              overallScore: scorecard.overallScore,
              analyticsJson: scorecard,
            },
          })
          .catch(() => {});
      }

      await prisma.user
        .update({
          where: { id: user.id },
          data: { xpPoints: { increment: 75 } },
        })
        .catch(() => {});

      return NextResponse.json({ scorecard });
    }

    const slidingWindow = input.history.slice(-8).map((m) => ({
      role: (m.role === "assistant" ? "assistant" : "user") as "user" | "assistant",
      content: m.codeSnippet
        ? `${m.content}\n\n[Submitted ${m.language || "code"}]:\n${m.codeSnippet}`
        : m.content,
    }));

    if (input.action === "start") {
      slidingWindow.push({
        role: "user",
        content: `Begin the mock interview for ${input.jobTitle} focusing on topic "${input.topic}" (${input.difficulty} difficulty). Greet briefly in 1 sentence and ask your first auto-generated question tailored to "${input.topic}".`,
      });
    } else if (input.userMessage || input.codeSnippet) {
      const turnText = input.codeSnippet
        ? `${input.userMessage || "Here is my code solution."}\n\n[Submitted ${input.language || "code"}]:\n${input.codeSnippet}`
        : input.userMessage || "";
      slidingWindow.push({ role: "user", content: turnText });
    }

    const systemPrompt = buildInterviewSystemPrompt({
      resumeText: input.resumeText,
      jobTitle: input.jobTitle,
      jobDescription: input.jobDescription,
      difficulty: input.difficulty,
      topic: input.topic,
    });

    let interviewId = input.interviewId;
    if (interviewId) {
      if (input.action === "reply" && (input.userMessage || input.codeSnippet)) {
        await prisma.interviewMessage.create({
          data: {
            interviewId,
            role: "user",
            content: input.userMessage || "Submitted code",
            codeSnippet: input.codeSnippet ?? null,
            language: input.language ?? null,
            turnIndex: input.history.length,
          },
        });
      }
    } else {
      const created = await prisma.interview.create({
        data: {
          userId: user.id,
          difficulty: input.difficulty,
          status: "active",
        },
      });
      interviewId = created.id;
    }

    const activeInterviewId = interviewId;
    const encoder = new TextEncoder();

    const stream = new ReadableStream({
      async start(controller) {
        const sendEvent = (payload: Record<string, unknown>) => {
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify(payload)}\n\n`)
          );
        };

        sendEvent({ type: "meta", interviewId: activeInterviewId });

        let fullReply = await streamConversationTurn({
          system: systemPrompt,
          messages: slidingWindow,
          onChunk: (chunk) => sendEvent({ type: "token", text: chunk }),
        });

        let promptForCode = false;
        let codeChallengePrompt: string | undefined;

        if (!fullReply) {
          const userTurnCount = input.history.filter((m) => m.role === "user").length;
          const fallback = buildDeterministicInterviewerReply({
            action: input.action === "start" ? "start" : "reply",
            resumeText: input.resumeText,
            jobTitle: input.jobTitle,
            jobDescription: input.jobDescription,
            difficulty: input.difficulty,
            topic: input.topic,
            turnCount: userTurnCount,
            userMessage: input.userMessage,
            codeSnippet: input.codeSnippet,
          });
          fullReply = fallback.reply;
          promptForCode = fallback.promptForCode;
          codeChallengePrompt = fallback.codeChallengePrompt;

          const words = fullReply.split(" ");
          for (let i = 0; i < words.length; i++) {
            const token = (i === 0 ? "" : " ") + words[i];
            sendEvent({ type: "token", text: token });
            await new Promise((r) => setTimeout(r, 18));
          }
        } else if (/code editor|code pad|write a function|implement/i.test(fullReply)) {
          promptForCode = true;
        }

        await prisma.interviewMessage
          .create({
            data: {
              interviewId: activeInterviewId,
              role: "assistant",
              content: fullReply,
              turnIndex: input.history.length + 1,
            },
          })
          .catch(() => {});

        sendEvent({
          type: "done",
          interviewId: activeInterviewId,
          fullReply,
          promptForCode,
          codeChallengePrompt,
        });
        controller.close();
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
        Connection: "keep-alive",
      },
    });
  } catch (error) {
    console.error("[Interview API Error]", error);
    return NextResponse.json(
      { error: "Failed to process interview turn." },
      { status: 500 }
    );
  }
}
