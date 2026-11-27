import { z } from "zod";

export const AtsToneSchema = z.enum(["coach", "roast"]);

export const AtsLackingAreaSchema = z.object({
  title: z.string(),
  severity: z.enum(["high", "medium", "low"]),
  detail: z.string(),
});

export const AtsRecommendedAdditionSchema = z.object({
  section: z.string(),
  reason: z.string(),
  bullet: z.string(),
});

export const AtsBulletRoastSchema = z.object({
  original: z.string(),
  roast: z.string(),
  improved: z.string(),
});

export const AtsBreakdownSchema = z.object({
  hardSkillsScore: z.number().min(0).max(100),
  experienceRelevanceScore: z.number().min(0).max(100),
  quantifiedImpactScore: z.number().min(0).max(100),
  formattingScore: z.number().min(0).max(100),
});

export const AtsAnalysisSchema = z.object({
  atsScore: z.number().int().min(0).max(100),
  impactScore: z.number().int().min(0).max(100),
  verdict: z.string(),
  summary: z.string(),
  breakdown: AtsBreakdownSchema,
  matchedKeywords: z.array(z.string()),
  missingKeywords: z.array(z.string()),
  lackingAreas: z.array(AtsLackingAreaSchema),
  recommendedAdditions: z.array(AtsRecommendedAdditionSchema),
  skillsPatch: z.string(),
  bulletRoasts: z.array(AtsBulletRoastSchema),
});

export type AtsAnalysis = z.infer<typeof AtsAnalysisSchema>;

export const InterviewDifficultySchema = z.enum([
  "Normal",
  "Intermediate",
  "Hard",
]);

export const InterviewMessageInputSchema = z.object({
  role: z.enum(["user", "assistant", "system"]),
  content: z.string(),
  codeSnippet: z.string().optional().nullable(),
  language: z.string().optional().nullable(),
});

export const InterviewTurnRequestSchema = z.object({
  interviewId: z.string().optional(),
  action: z.enum(["start", "reply", "finish"]).default("reply"),
  difficulty: InterviewDifficultySchema.default("Intermediate"),
  topic: z.string().default("Resume & JD Mixed"),
  resumeText: z.string().default(""),
  jobTitle: z.string().min(2).default("Software Engineer"),
  jobDescription: z.string().default(""),
  userMessage: z.string().optional(),
  codeSnippet: z.string().optional(),
  language: z.string().optional(),
  history: z.array(InterviewMessageInputSchema).default([]),
  userId: z.string().optional(),
});

export const InterviewTurnResponseSchema = z.object({
  reply: z.string(),
  promptForCode: z.boolean().default(false),
  suggestedLanguage: z.enum(["python", "javascript", "java", "cpp"]).optional(),
  codeChallengePrompt: z.string().optional(),
  focusTopic: z.string(),
});

export const InterviewQuestionComparisonSchema = z.object({
  question: z.string(),
  candidateAnswer: z.string(),
  score: z.number().int().min(0).max(10),
  feedback: z.string(),
  idealAnswer: z.string(),
});

export const InterviewScorecardSchema = z.object({
  overallScore: z.number().int().min(0).max(100),
  technicalDepth: z.number().int().min(0).max(100),
  communicationClarity: z.number().int().min(0).max(100),
  problemSolving: z.number().int().min(0).max(100),
  fillerWordCount: z.number().int().min(0),
  fillerWordsBreakdown: z.record(z.string(), z.number().int().min(0)),
  hireSignal: z.enum(["Strong Hire", "Hire", "Lean Hire", "No Hire"]),
  strengths: z.array(z.string()),
  improvements: z.array(z.string()),
  questionComparisons: z.array(InterviewQuestionComparisonSchema),
});

export type InterviewScorecard = z.infer<typeof InterviewScorecardSchema>;

export const McqCategorySchema = z.enum([
  "DSA (Arrays, Trees, DP, Graphs)",
  "HTML & CSS",
  "JavaScript / TypeScript",
  "Python",
  "Java",
  "C++",
  "SQL",
]);

export const McqDifficultySchema = z.enum(["Normal", "Intermediate", "Hard"]);

export const McqQuestionSchema = z.object({
  id: z.string().optional(),
  category: McqCategorySchema,
  difficulty: McqDifficultySchema,
  question: z.string(),
  codeSnippet: z.string().nullable().optional(),
  options: z.array(z.string()).length(4),
  correctIndex: z.number().int().min(0).max(3),
  explanation: z.string(),
});

export const McqGenerateRequestSchema = z.object({
  category: McqCategorySchema,
  difficulty: McqDifficultySchema,
  count: z.number().int().min(1).max(10).default(10),
});

export const McqGenerateResponseSchema = z.object({
  questions: z.array(McqQuestionSchema).min(1).max(10),
});

export type McqQuestionItem = z.infer<typeof McqQuestionSchema>;

export const SupportedLanguageSchema = z.enum([
  "python",
  "javascript",
  "java",
  "cpp",
]);

export type SupportedLanguage = z.infer<typeof SupportedLanguageSchema>;

export const TestCaseSchema = z.object({
  input: z.string(),
  expectedOutput: z.string(),
  isHidden: z.boolean().default(false),
  explanation: z.string().optional(),
});

export type TestCase = z.infer<typeof TestCaseSchema>;

export const CodeExecuteRequestSchema = z.object({
  problemId: z.string(),
  language: SupportedLanguageSchema,
  code: z.string().min(1).max(50000),
  mode: z.enum(["sample", "submit"]).default("sample"),
  userId: z.string().optional(),
});

export const TestCaseResultSchema = z.object({
  index: z.number().int(),
  isHidden: z.boolean(),
  passed: z.boolean(),
  input: z.string(),
  expectedOutput: z.string(),
  actualOutput: z.string(),
  stderr: z.string().optional(),
  runtimeMs: z.number(),
  memoryKb: z.number().optional(),
});

export const CodeExecutionResponseSchema = z.object({
  status: z.enum([
    "Accepted",
    "Wrong Answer",
    "Runtime Error",
    "Compilation Error",
    "Time Limit Exceeded",
  ]),
  passedTests: z.number().int(),
  totalTests: z.number().int(),
  executionTimeMs: z.number(),
  memoryKb: z.number(),
  results: z.array(TestCaseResultSchema),
  engine: z.enum(["judge0", "piston", "local-fallback"]),
});

export type CodeExecutionResponse = z.infer<typeof CodeExecutionResponseSchema>;

export const RegisterSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
  email: z.string().trim().email("Please enter a valid email address").toLowerCase(),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128),
  targetRole: z
    .string()
    .trim()
    .min(2)
    .max(100)
    .optional()
    .default("Software Engineer (SDE-1)"),
});

export const LoginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address").toLowerCase(),
  password: z.string().min(1, "Password is required"),
});

