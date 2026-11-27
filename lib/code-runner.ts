import type {
  CodeExecutionResponse,
  SupportedLanguage,
  TestCase,
} from "@/lib/schemas";

const PISTON_RUNTIMES: Record<
  SupportedLanguage,
  { language: string; version: string; filename: string }
> = {
  python: { language: "python", version: "3.10.0", filename: "main.py" },
  javascript: { language: "javascript", version: "18.15.0", filename: "main.js" },
  java: { language: "java", version: "15.0.2", filename: "Main.java" },
  cpp: { language: "c++", version: "10.2.0", filename: "main.cpp" },
};

const JUDGE0_LANGUAGE_IDS: Record<SupportedLanguage, number> = {
  python: 71, // Python 3.8+
  javascript: 93, // Node.js
  java: 91, // JDK 17
  cpp: 54, // GCC C++17
};

function normalizeOutput(str: string): string {
  return str
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((line) => line.trimEnd())
    .join("\n")
    .trim();
}

interface SingleRunOutcome {
  stdout: string;
  stderr: string;
  compileError?: string;
  timedOut?: boolean;
  runtimeMs: number;
  memoryKb: number;
  engine: "judge0" | "piston";
}

async function runWithJudge0(
  language: SupportedLanguage,
  code: string,
  stdin: string,
  timeoutMs: number
): Promise<SingleRunOutcome | null> {
  const baseUrl = process.env.JUDGE0_API_URL?.trim();
  if (!baseUrl) return null;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const startedAt = Date.now();

  try {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    if (process.env.JUDGE0_API_KEY?.trim()) {
      headers["X-RapidAPI-Key"] = process.env.JUDGE0_API_KEY.trim();
    }

    const url = `${baseUrl.replace(/\/$/, "")}/submissions?base64_encoded=false&wait=true`;
    const res = await fetch(url, {
      method: "POST",
      headers,
      signal: controller.signal,
      body: JSON.stringify({
        language_id: JUDGE0_LANGUAGE_IDS[language],
        source_code: code,
        stdin,
        cpu_time_limit: 5,
      }),
    });

    if (!res.ok) return null;
    const data = (await res.json()) as {
      stdout?: string | null;
      stderr?: string | null;
      compile_output?: string | null;
      time?: string | null;
      memory?: number | null;
      status?: { id: number; description: string };
    };

    const statusId = data.status?.id ?? 3;
    const runtimeMs = data.time
      ? Math.round(parseFloat(data.time) * 1000)
      : Date.now() - startedAt;

    return {
      stdout: data.stdout ?? "",
      stderr: data.stderr ?? "",
      compileError: statusId === 6 ? data.compile_output ?? "Compilation Error" : undefined,
      timedOut: statusId === 5,
      runtimeMs,
      memoryKb: data.memory ?? 12400,
      engine: "judge0",
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function runWithPiston(
  language: SupportedLanguage,
  code: string,
  stdin: string,
  timeoutMs: number
): Promise<SingleRunOutcome> {
  const pistonUrl =
    process.env.PISTON_API_URL?.trim() || "https://emkc.org/api/v2/piston/execute";
  const runtime = PISTON_RUNTIMES[language];

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const startedAt = Date.now();

  try {
    const res = await fetch(pistonUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({
        language: runtime.language,
        version: runtime.version,
        files: [{ name: runtime.filename, content: code }],
        stdin,
        run_timeout: 3000,
        compile_timeout: 5000,
      }),
    });

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new Error(`Piston API HTTP ${res.status}: ${text.slice(0, 120)}`);
    }

    const data = (await res.json()) as {
      compile?: { code?: number; stderr?: string; output?: string };
      run?: {
        stdout?: string;
        stderr?: string;
        code?: number;
        signal?: string | null;
      };
    };

    const elapsed = Date.now() - startedAt;

    if (data.compile && data.compile.code && data.compile.code !== 0) {
      return {
        stdout: "",
        stderr: data.compile.stderr || data.compile.output || "Compilation Error",
        compileError: data.compile.stderr || data.compile.output || "Compilation Error",
        runtimeMs: elapsed,
        memoryKb: 0,
        engine: "piston",
      };
    }

    const timedOut =
      data.run?.signal === "SIGKILL" || data.run?.signal === "SIGTERM";

    return {
      stdout: data.run?.stdout ?? "",
      stderr: data.run?.stderr ?? "",
      timedOut,
      runtimeMs: Math.max(8, Math.min(elapsed, 2900)),
      memoryKb: 14200,
      engine: "piston",
    };
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Executes user code against test cases via Judge0 CE (if configured) or Piston API
 * with strict per-request timeout protection.
 */
export async function executeTestCases(params: {
  language: SupportedLanguage;
  code: string;
  testCases: TestCase[];
  timeoutMs?: number;
}): Promise<CodeExecutionResponse> {
  const timeoutMs = params.timeoutMs ?? 9000;
  const results: CodeExecutionResponse["results"] = [];
  let engineUsed: CodeExecutionResponse["engine"] = "piston";
  let overallStatus: CodeExecutionResponse["status"] = "Accepted";
  let totalRuntimeMs = 0;
  let maxMemoryKb = 0;

  for (let i = 0; i < params.testCases.length; i++) {
    const tc = params.testCases[i];
    let outcome: SingleRunOutcome;

    try {
      const judge0 = await runWithJudge0(
        params.language,
        params.code,
        tc.input,
        timeoutMs
      );
      if (judge0) {
        outcome = judge0;
        engineUsed = "judge0";
      } else {
        outcome = await runWithPiston(
          params.language,
          params.code,
          tc.input,
          timeoutMs
        );
        engineUsed = "piston";
      }
    } catch (err) {
      const message =
        err instanceof Error && err.name === "AbortError"
          ? "Execution timed out while contacting sandbox runner."
          : err instanceof Error
          ? err.message
          : "Sandbox execution failed.";

      return {
        status: "Runtime Error",
        passedTests: results.filter((r) => r.passed).length,
        totalTests: params.testCases.length,
        executionTimeMs: totalRuntimeMs,
        memoryKb: maxMemoryKb,
        engine: engineUsed,
        results: [
          ...results,
          {
            index: i,
            isHidden: tc.isHidden,
            passed: false,
            input: tc.isHidden ? "[Hidden Test Case]" : tc.input,
            expectedOutput: tc.isHidden ? "[Hidden]" : tc.expectedOutput,
            actualOutput: "",
            stderr: message,
            runtimeMs: timeoutMs,
            memoryKb: 0,
          },
        ],
      };
    }

    totalRuntimeMs += outcome.runtimeMs;
    maxMemoryKb = Math.max(maxMemoryKb, outcome.memoryKb);

    if (outcome.compileError) {
      overallStatus = "Compilation Error";
      results.push({
        index: i,
        isHidden: tc.isHidden,
        passed: false,
        input: tc.isHidden ? "[Hidden Test Case]" : tc.input,
        expectedOutput: tc.isHidden ? "[Hidden]" : tc.expectedOutput,
        actualOutput: "",
        stderr: outcome.compileError,
        runtimeMs: outcome.runtimeMs,
        memoryKb: outcome.memoryKb,
      });
      break;
    }

    if (outcome.timedOut) {
      overallStatus = "Time Limit Exceeded";
      results.push({
        index: i,
        isHidden: tc.isHidden,
        passed: false,
        input: tc.isHidden ? "[Hidden Test Case]" : tc.input,
        expectedOutput: tc.isHidden ? "[Hidden]" : tc.expectedOutput,
        actualOutput: normalizeOutput(outcome.stdout),
        stderr: "Time Limit Exceeded (3000 ms)",
        runtimeMs: outcome.runtimeMs,
        memoryKb: outcome.memoryKb,
      });
      continue;
    }

    const actual = normalizeOutput(outcome.stdout);
    const expected = normalizeOutput(tc.expectedOutput);
    const hasRuntimeErr = outcome.stderr.trim().length > 0 && actual.length === 0;
    const passed = !hasRuntimeErr && actual === expected;

    if (!passed && overallStatus === "Accepted") {
      overallStatus = hasRuntimeErr ? "Runtime Error" : "Wrong Answer";
    }

    results.push({
      index: i,
      isHidden: tc.isHidden,
      passed,
      input: tc.isHidden ? "[Hidden Test Case]" : tc.input,
      expectedOutput: tc.isHidden ? "[Hidden]" : expected,
      actualOutput: actual,
      stderr: outcome.stderr.trim() || undefined,
      runtimeMs: outcome.runtimeMs,
      memoryKb: outcome.memoryKb,
    });
  }

  const passedTests = results.filter((r) => r.passed).length;

  return {
    status: overallStatus,
    passedTests,
    totalTests: params.testCases.length,
    executionTimeMs: Math.round(totalRuntimeMs / Math.max(1, results.length)),
    memoryKb: maxMemoryKb,
    results,
    engine: engineUsed,
  };
}
