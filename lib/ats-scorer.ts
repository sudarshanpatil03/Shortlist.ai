import { AtsAnalysisSchema, type AtsAnalysis } from "@/lib/schemas";
import { generateStructuredJson } from "@/lib/ai";
import { buildAtsPrompt } from "@/lib/prompts";

const TECH_KEYWORD_DICTIONARY = [
  "TypeScript",
  "JavaScript",
  "Python",
  "Java",
  "C++",
  "Go",
  "Rust",
  "SQL",
  "React",
  "Next.js",
  "Vue",
  "Angular",
  "Tailwind CSS",
  "Node.js",
  "Express",
  "NestJS",
  "FastAPI",
  "Django",
  "Spring Boot",
  "PostgreSQL",
  "MySQL",
  "MongoDB",
  "Redis",
  "Prisma",
  "GraphQL",
  "REST",
  "Docker",
  "Kubernetes",
  "AWS",
  "GCP",
  "Azure",
  "Terraform",
  "CI/CD",
  "GitHub Actions",
  "Jest",
  "Vitest",
  "Playwright",
  "Cypress",
  "Kafka",
  "RabbitMQ",
  "WebSockets",
  "OAuth2",
  "JWT",
  "Rate Limiting",
  "Microservices",
  "Prometheus",
  "Linux",
  "Git",
  "Core Web Vitals",
  "WCAG",
  "Zustand",
  "Redux",
  "TanStack Query",
];

export interface DeterministicAtsSignals {
  jdKeywords: string[];
  matchedKeywords: string[];
  missingKeywords: string[];
  hardSkillsScore: number;
  experienceRelevanceScore: number;
  quantifiedImpactScore: number;
  formattingScore: number;
  hybridDeterministicScore: number;
  metricCount: number;
  weakBullets: string[];
}

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function containsKeyword(haystack: string, keyword: string): boolean {
  const pattern = new RegExp(`(^|[^a-z0-9])${escapeRegex(keyword.toLowerCase())}([^a-z0-9]|$)`, "i");
  return pattern.test(haystack);
}

/**
 * Deterministic keyword, metric, and formatting analyzer (`lib/ats-scorer.ts`).
 * Weights: Hard Skills (40%), Experience Relevance (30%), Quantified Impact (20%), Formatting (10%).
 */
export function computeDeterministicSignals(
  resumeText: string,
  jobDescription: string
): DeterministicAtsSignals {
  const resumeLower = resumeText.toLowerCase();
  const jdLower = jobDescription.toLowerCase();

  // Identify tech keywords explicitly demanded by the JD
  let jdKeywords = TECH_KEYWORD_DICTIONARY.filter((kw) =>
    containsKeyword(jdLower, kw)
  );

  // Fallback: if JD has unusual terms, extract capitalized tech tokens
  if (jdKeywords.length < 4) {
    const fallbackTokens = Array.from(
      new Set(
        (jobDescription.match(/\b[A-Z][A-Za-z0-9.+#/-]{1,18}\b/g) ?? []).filter(
          (w) => !["Role", "Requirements", "Experience", "Strong", "The", "With"].includes(w)
        )
      )
    ).slice(0, 12);
    jdKeywords = Array.from(new Set([...jdKeywords, ...fallbackTokens]));
  }

  const matchedKeywords = jdKeywords.filter((kw) =>
    containsKeyword(resumeLower, kw)
  );
  const missingKeywords = jdKeywords.filter(
    (kw) => !containsKeyword(resumeLower, kw)
  );

  // 1. Hard Skills Match (40%)
  const hardSkillsScore =
    jdKeywords.length > 0
      ? Math.round((matchedKeywords.length / jdKeywords.length) * 100)
      : 65;

  // 2. Project/Experience Relevance (30%) via non-stopword JD token overlap
  const jdWords = Array.from(
    new Set(
      jdLower
        .split(/[^a-z0-9+#.]+/)
        .filter((w) => w.length >= 4)
    )
  );
  const overlapCount = jdWords.filter((w) => resumeLower.includes(w)).length;
  const experienceRelevanceScore = Math.min(
    96,
    Math.max(32, Math.round((overlapCount / Math.max(1, jdWords.length)) * 135))
  );

  // 3. Quantified Impact (20%) via numeric metrics (%, ms, s, k, +, x, $)
  const metricMatches =
    resumeText.match(
      /\b\d+(\.\d+)?(%|ms|s\b|x\b|k\+|\+|mb|gb|req\/|rps|users|rows)/gi
    ) ?? [];
  const metricCount = metricMatches.length;
  const quantifiedImpactScore = Math.min(98, 25 + metricCount * 14);

  // 4. Formatting & Completeness (10%)
  const expectedSections = ["education", "skills", "experience", "project"];
  const sectionHits = expectedSections.filter((sec) =>
    resumeLower.includes(sec)
  ).length;
  const hasLinks = /github\.com|linkedin\.com|http/i.test(resumeText);
  const wordCount = resumeText.trim().split(/\s+/).length;
  const lengthScore = wordCount >= 140 && wordCount <= 950 ? 25 : 12;
  const formattingScore = Math.min(
    100,
    sectionHits * 17 + (hasLinks ? 15 : 0) + lengthScore
  );

  // Weighted hybrid score: 40% + 30% + 20% + 10%
  const hybridDeterministicScore = Math.round(
    hardSkillsScore * 0.4 +
      experienceRelevanceScore * 0.3 +
      quantifiedImpactScore * 0.2 +
      formattingScore * 0.1
  );

  // Identify weak bullets lacking metrics or starting with passive phrases
  const lines = resumeText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.startsWith("-") || l.startsWith("•"));

  const weakBullets = lines
    .filter(
      (l) =>
        !/\d+(%|ms|x|k|\+)/i.test(l) ||
        /\b(worked on|helped with|fixed bugs|attended|basic|created a)\b/i.test(l)
    )
    .map((l) => l.replace(/^[-•]\s*/, ""))
    .slice(0, 4);

  return {
    jdKeywords,
    matchedKeywords,
    missingKeywords,
    hardSkillsScore,
    experienceRelevanceScore,
    quantifiedImpactScore,
    formattingScore,
    hybridDeterministicScore,
    metricCount,
    weakBullets,
  };
}

function buildFallbackAnalysis(params: {
  signals: DeterministicAtsSignals;
  jobTitle: string;
  tone: "coach" | "roast";
}): AtsAnalysis {
  const { signals, tone } = params;
  const isRoast = tone === "roast";
  const topMissing = signals.missingKeywords.slice(0, 8);

  const lackingAreas: AtsAnalysis["lackingAreas"] = [];
  if (signals.metricCount < 3) {
    lackingAreas.push({
      title: "Low Quantified Impact Density",
      severity: "high",
      detail: isRoast
        ? `Found only ${signals.metricCount} measurable metric(s). "Built APIs" without p95 latency, QPS, or % speedup looks like a tutorial project.`
        : `Only ${signals.metricCount} quantified metric(s) detected. Add latency (ms), throughput, coverage %, or scale numbers to your top bullets.`,
    });
  }
  if (topMissing.length > 0) {
    lackingAreas.push({
      title: `Missing ${topMissing.length} Core JD Keywords`,
      severity: topMissing.length >= 4 ? "high" : "medium",
      detail: `The ATS parser expects explicit proof of ${topMissing.slice(0, 4).join(", ")}. Right now they are absent from your skills and project bullets.`,
    });
  }
  if (signals.formattingScore < 75) {
    lackingAreas.push({
      title: "Section Completeness & Links",
      severity: "medium",
      detail:
        "Ensure clear headings (Education, Skills, Experience, Projects) and clickable GitHub/LinkedIn links for recruiter verification.",
    });
  } else {
    lackingAreas.push({
      title: "Missing Production Reliability & Testing Proof",
      severity: "medium",
      detail:
        "Highlight automated tests, CI/CD pipelines, error handling, or caching strategies rather than stopping at basic CRUD features.",
    });
  }

  const primaryMissing = topMissing.slice(0, 3).join(", ") || "Docker, Redis, CI/CD";
  const recommendedAdditions: AtsAnalysis["recommendedAdditions"] = [
    {
      section: "Experience / Top Project",
      reason: `Bridges missing keywords (${primaryMissing}) and boosts quantified impact.`,
      bullet: `Engineered production-grade REST endpoints with ${topMissing[0] || "Redis"} caching and ${topMissing[1] || "Docker"} containerization, cutting p95 API latency by 42% under load testing.`,
    },
    {
      section: "Testing & CI/CD",
      reason: "Demonstrates engineering rigor beyond happy-path feature coding.",
      bullet: `Automated unit and integration suites via ${topMissing[2] || "GitHub Actions"} CI, enforcing strict TypeScript checks and 90%+ test coverage before merges.`,
    },
    {
      section: "Scalability & Observability",
      reason: "Signals readiness for SDE-1 production ownership.",
      bullet: `Added structured request logging, rate limiting, and indexed SQL queries to handle 5,000+ daily requests with <180ms median response time.`,
    },
  ];

  const bulletRoasts: AtsAnalysis["bulletRoasts"] = (
    signals.weakBullets.length > 0
      ? signals.weakBullets
      : [
          "Worked on the application frontend and backend APIs.",
          "Fixed bugs and attended daily team standups.",
        ]
  )
    .slice(0, 3)
    .map((orig, idx) => ({
      original: orig,
      roast: isRoast
        ? idx === 0
          ? "Zero scope, zero metrics, pure filler. Any bootcamp grad could paste this line."
          : "Describing job attendance or vague bug fixes wastes precious above-the-fold real estate."
        : "Too generic for an ATS or hiring manager—specify the exact architecture, bottleneck, and measurable outcome.",
      improved:
        idx === 0
          ? `Architected modular ${signals.matchedKeywords[0] || "TypeScript"} components and indexed ${signals.matchedKeywords[1] || "PostgreSQL"} queries, improving page load speed by 36%.`
          : `Eliminated 15+ edge-case defects by adding automated ${topMissing[0] || "integration"} checks in CI, cutting regression issues by 40%.`,
    }));

  const score = signals.hybridDeterministicScore;
  const verdict =
    score >= 80
      ? isRoast
        ? "Actually Decent — Minor Polish Needed Before Applying"
        : "Strong Match — Ready for Technical Screen"
      : score >= 60
      ? isRoast
        ? "Mid-Tier Draft — Survives Filter Barely, Gets Grilled in Review"
        : "Moderate Match — Bridge Key Skill & Metric Gaps"
      : isRoast
      ? "ATS Reject Pile — Heavy Keyword & Impact Surgery Required"
      : "Low Match — Tailor Stack Keywords & Quantify Bullets";

  const skillsPatch = Array.from(
    new Set([...signals.matchedKeywords, ...topMissing.slice(0, 5)])
  ).join(", ");

  return {
    atsScore: score,
    impactScore: signals.quantifiedImpactScore,
    verdict,
    summary: isRoast
      ? `Your resume lands a ${score}/100 against ${params.jobTitle}. You hit ${signals.matchedKeywords.length} JD keywords, missed ${signals.missingKeywords.length}, and have ${signals.metricCount} hard metrics—fix the weak bullets below before submitting.`
      : `Your resume scores ${score}/100 for ${params.jobTitle} using our weighted ATS rubric (40% skills, 30% relevance, 20% impact, 10% formatting). Adding ${topMissing.slice(0, 3).join(", ") || "quantified metrics"} will significantly raise your shortlist odds.`,
    breakdown: {
      hardSkillsScore: signals.hardSkillsScore,
      experienceRelevanceScore: signals.experienceRelevanceScore,
      quantifiedImpactScore: signals.quantifiedImpactScore,
      formattingScore: signals.formattingScore,
    },
    matchedKeywords: signals.matchedKeywords,
    missingKeywords: signals.missingKeywords,
    lackingAreas,
    recommendedAdditions,
    skillsPatch: `Recommended Skills Patch: ${skillsPatch}`,
    bulletRoasts,
  };
}

/**
 * Hybrid ATS Scorer:
 * Combines deterministic keyword/metric scoring with Zod-validated LLM semantic analysis.
 */
export async function analyzeResumeHybrid(params: {
  resumeText: string;
  jobTitle: string;
  jobDescription: string;
  tone: "coach" | "roast";
}): Promise<{ analysis: AtsAnalysis; source: "ai-hybrid" | "deterministic" }> {
  const signals = computeDeterministicSignals(
    params.resumeText,
    params.jobDescription
  );

  const deterministicSummary = [
    `Matched JD Keywords (${signals.matchedKeywords.length}): ${signals.matchedKeywords.join(", ") || "None"}`,
    `Missing JD Keywords (${signals.missingKeywords.length}): ${signals.missingKeywords.join(", ") || "None"}`,
    `Deterministic Scores -> Hard Skills (40%): ${signals.hardSkillsScore}, Relevance (30%): ${signals.experienceRelevanceScore}, Quantified Impact (20%): ${signals.quantifiedImpactScore}, Formatting (10%): ${signals.formattingScore}`,
    `Weighted Deterministic Baseline: ${signals.hybridDeterministicScore}/100`,
  ].join("\n");

  const prompt = buildAtsPrompt({
    resumeText: params.resumeText,
    jobTitle: params.jobTitle,
    jobDescription: params.jobDescription,
    tone: params.tone,
    deterministicSummary,
  });

  const aiResult = await generateStructuredJson({
    system: prompt.system,
    user: prompt.user,
    schema: AtsAnalysisSchema,
    temperature: params.tone === "roast" ? 0.55 : 0.3,
  });

  if (aiResult) {
    // Blend deterministic weights (40%) with LLM semantic breakdown (60%) for stability
    const blendedHard = Math.round(
      signals.hardSkillsScore * 0.45 + aiResult.breakdown.hardSkillsScore * 0.55
    );
    const blendedExp = Math.round(
      signals.experienceRelevanceScore * 0.3 +
        aiResult.breakdown.experienceRelevanceScore * 0.7
    );
    const blendedImpact = Math.round(
      signals.quantifiedImpactScore * 0.35 +
        aiResult.breakdown.quantifiedImpactScore * 0.65
    );
    const blendedFormat = Math.round(
      signals.formattingScore * 0.4 + aiResult.breakdown.formattingScore * 0.6
    );
    const hybridAtsScore = Math.round(
      blendedHard * 0.4 +
        blendedExp * 0.3 +
        blendedImpact * 0.2 +
        blendedFormat * 0.1
    );

    return {
      source: "ai-hybrid",
      analysis: {
        ...aiResult,
        atsScore: hybridAtsScore,
        impactScore: blendedImpact,
        breakdown: {
          hardSkillsScore: blendedHard,
          experienceRelevanceScore: blendedExp,
          quantifiedImpactScore: blendedImpact,
          formattingScore: blendedFormat,
        },
        matchedKeywords: Array.from(
          new Set([...signals.matchedKeywords, ...aiResult.matchedKeywords])
        ),
        missingKeywords: Array.from(
          new Set([...signals.missingKeywords, ...aiResult.missingKeywords])
        ).filter((kw) => !signals.matchedKeywords.includes(kw)),
      },
    };
  }

  return {
    source: "deterministic",
    analysis: buildFallbackAnalysis({
      signals,
      jobTitle: params.jobTitle,
      tone: params.tone,
    }),
  };
}
