"use client";

import React, { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import {
  Code2,
  Play,
  Send,
  RotateCcw,
  CheckCircle2,
  XCircle,
  Lightbulb,
  Loader2,
  Terminal,
  Clock,
  Cpu,
} from "lucide-react";
import { useAppContext } from "@/components/providers/app-context";
import { AuthGuard } from "@/components/auth-guard";
import type {
  CodeExecutionResponse,
  SupportedLanguage,
  TestCase,
} from "@/lib/schemas";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const MonacoEditor = dynamic(() => import("@monaco-editor/react"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full items-center justify-center bg-[#09090B] text-xs text-zinc-500">
      Loading Monaco Editor...
    </div>
  ),
});

interface ProblemItem {
  id: string;
  slug: string;
  title: string;
  difficulty: "Normal" | "Intermediate" | "Hard";
  tags: string[];
  description: string;
  constraints: string[];
  hints: string[];
  starterCodeJson: Record<SupportedLanguage, string>;
  testCasesJson: TestCase[];
}

const LANGUAGE_LABELS: Record<SupportedLanguage, string> = {
  python: "Python 3",
  javascript: "JavaScript (Node)",
  java: "Java",
  cpp: "C++",
};

export default function CodingSandboxPage() {
  const { user, solvedSlugs, markProblemSolved } = useAppContext();

  const [problems, setProblems] = useState<ProblemItem[]>([]);
  const [loadingProblems, setLoadingProblems] = useState(true);
  const [difficultyFilter, setDifficultyFilter] = useState<string>("All");
  const [tagFilter, setTagFilter] = useState<string>("All");

  const [activeProblem, setActiveProblem] = useState<ProblemItem | null>(null);
  const [language, setLanguage] = useState<SupportedLanguage>("python");
  const [fontSize, setFontSize] = useState<number>(14);
  const [code, setCode] = useState<string>("");
  const [showHints, setShowHints] = useState(false);

  const [runningMode, setRunningMode] = useState<"sample" | "submit" | null>(
    null
  );
  const [execResult, setExecResult] = useState<CodeExecutionResponse | null>(
    null
  );
  const [execError, setExecError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      setLoadingProblems(true);
      try {
        const res = await fetch(
          `/api/code/problems${user?.id ? `?userId=${user.id}` : ""}`
        );
        const data = await res.json();
        const list: ProblemItem[] = data.problems ?? [];
        setProblems(list);
        if (list.length > 0) {
          setActiveProblem(list[0]);
          setCode(list[0].starterCodeJson.python);
        }
      } finally {
        setLoadingProblems(false);
      }
    };
    load();
  }, [user?.id]);

  const allTags = useMemo(() => {
    const s = new Set<string>();
    problems.forEach((p) => p.tags.forEach((t) => s.add(t)));
    return ["All", ...Array.from(s)];
  }, [problems]);

  const filteredProblems = useMemo(() => {
    return problems.filter((p) => {
      const dOk =
        difficultyFilter === "All" || p.difficulty === difficultyFilter;
      const tOk = tagFilter === "All" || p.tags.includes(tagFilter);
      return dOk && tOk;
    });
  }, [problems, difficultyFilter, tagFilter]);

  const selectProblem = (p: ProblemItem) => {
    setActiveProblem(p);
    setCode(p.starterCodeJson[language]);
    setExecResult(null);
    setExecError(null);
    setShowHints(false);
  };

  const handleLanguageChange = (nextLang: SupportedLanguage) => {
    setLanguage(nextLang);
    if (activeProblem) {
      setCode(activeProblem.starterCodeJson[nextLang]);
    }
    setExecResult(null);
  };

  const handleExecute = async (mode: "sample" | "submit") => {
    if (!activeProblem) return;
    setRunningMode(mode);
    setExecError(null);
    try {
      const res = await fetch("/api/code/execute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          problemId: activeProblem.id || activeProblem.slug,
          language,
          code,
          mode,
          userId: user?.id,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Execution failed.");
      }
      setExecResult(data);
      if (mode === "submit" && data.status === "Accepted") {
        markProblemSolved(activeProblem.slug);
      }
    } catch (err) {
      setExecError((err as Error).message);
    } finally {
      setRunningMode(null);
    }
  };

  const visibleSamples = useMemo(
    () => activeProblem?.testCasesJson.filter((tc) => !tc.isHidden) ?? [],
    [activeProblem]
  );

  return (
    <AuthGuard>
      <div className="mx-auto max-w-[1440px] px-4 py-5 sm:px-6">
      {/* Top Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#27272A] bg-[#18181B] px-4 py-3">
        <div className="flex items-center gap-2">
          <Code2 className="h-5 w-5 text-sky-400" />
          <h1 className="text-base font-bold text-white">
            Live Coding Sandbox &amp; Test-Case Arena
          </h1>
          <Badge variant="neutral">{problems.length} Problems</Badge>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={language}
            onChange={(e) =>
              handleLanguageChange(e.target.value as SupportedLanguage)
            }
            className="h-8 rounded-md border border-[#27272A] bg-[#09090B] px-2.5 text-xs text-zinc-200"
            aria-label="Filter by language"
          >
            {(Object.keys(LANGUAGE_LABELS) as SupportedLanguage[]).map((lang) => (
              <option key={lang} value={lang}>
                Language: {LANGUAGE_LABELS[lang]}
              </option>
            ))}
          </select>

          <select
            value={difficultyFilter}
            onChange={(e) => setDifficultyFilter(e.target.value)}
            className="h-8 rounded-md border border-[#27272A] bg-[#09090B] px-2.5 text-xs text-zinc-200"
          >
            <option value="All">All Difficulties</option>
            <option value="Normal">Normal</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Hard">Hard</option>
          </select>

          <select
            value={tagFilter}
            onChange={(e) => setTagFilter(e.target.value)}
            className="h-8 rounded-md border border-[#27272A] bg-[#09090B] px-2.5 text-xs text-zinc-200"
          >
            {allTags.map((t) => (
              <option key={t} value={t}>
                {t === "All" ? "All Patterns" : t}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main 3-Pane Split Workspace */}
      <div className="mt-4 grid gap-4 lg:grid-cols-12">
        {/* Problem Browser List */}
        <Card className="lg:col-span-3 lg:h-[calc(100vh-10.5rem)] min-h-[420px] overflow-y-auto p-3 space-y-1.5">
          <p className="px-2 pb-1 text-[11px] font-mono uppercase tracking-wider text-zinc-500">
            Problem Browser
          </p>
          {loadingProblems ? (
            <div className="flex h-40 items-center justify-center">
              <Loader2 className="h-5 w-5 animate-spin text-[#10B981]" />
            </div>
          ) : (
            filteredProblems.map((p) => {
              const isSolved = solvedSlugs.includes(p.slug);
              const isSelected = activeProblem?.slug === p.slug;
              return (
                <button
                  key={p.slug}
                  onClick={() => selectProblem(p)}
                  className={`w-full rounded-lg border p-2.5 text-left transition-colors ${
                    isSelected
                      ? "border-[#10B981]/60 bg-[#10B981]/10"
                      : "border-transparent bg-[#09090B]/60 hover:border-[#27272A] hover:bg-[#09090B]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-xs font-semibold text-zinc-100">
                      {p.title}
                    </span>
                    {isSolved && (
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#10B981]" />
                    )}
                  </div>
                  <div className="mt-1.5 flex flex-wrap items-center gap-1">
                    <Badge
                      variant={
                        p.difficulty === "Normal"
                          ? "emerald"
                          : p.difficulty === "Intermediate"
                          ? "amber"
                          : "crimson"
                      }
                      className="px-1.5 py-0 text-[10px]"
                    >
                      {p.difficulty}
                    </Badge>
                    {p.tags.slice(0, 2).map((tag) => (
                      <span
                        key={tag}
                        className="rounded bg-zinc-800 px-1.5 py-0.5 text-[10px] text-zinc-400"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </button>
              );
            })
          )}
        </Card>

        {/* Left Problem Statement */}
        <Card className="lg:col-span-4 lg:h-[calc(100vh-10.5rem)] min-h-[540px] overflow-y-auto p-5">
          {activeProblem ? (
            <div className="space-y-5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-lg font-bold text-white">
                    {activeProblem.title}
                  </h2>
                  <Badge
                    variant={
                      activeProblem.difficulty === "Normal"
                        ? "emerald"
                        : activeProblem.difficulty === "Intermediate"
                        ? "amber"
                        : "crimson"
                    }
                  >
                    {activeProblem.difficulty}
                  </Badge>
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {activeProblem.tags.map((t) => (
                    <Badge key={t} variant="neutral">
                      {t}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="whitespace-pre-wrap text-xs leading-relaxed text-zinc-300">
                {activeProblem.description}
              </div>

              <div className="space-y-3">
                <p className="text-xs font-semibold text-zinc-200">
                  Sample Examples (stdin / stdout)
                </p>
                {visibleSamples.map((ex, i) => (
                  <div
                    key={i}
                    className="rounded-lg border border-[#27272A] bg-[#09090B] p-3 font-mono text-[11px] space-y-1.5"
                  >
                    <div>
                      <span className="text-zinc-500">Input:</span>
                      <pre className="mt-0.5 text-zinc-200">{ex.input}</pre>
                    </div>
                    <div>
                      <span className="text-zinc-500">Expected Output:</span>
                      <pre className="mt-0.5 text-[#10B981]">
                        {ex.expectedOutput}
                      </pre>
                    </div>
                    {ex.explanation && (
                      <p className="font-sans text-[11px] text-zinc-400">
                        {ex.explanation}
                      </p>
                    )}
                  </div>
                ))}
              </div>

              <div>
                <p className="text-xs font-semibold text-zinc-200">
                  Constraints
                </p>
                <ul className="mt-1.5 list-disc pl-4 space-y-1 font-mono text-[11px] text-zinc-400">
                  {activeProblem.constraints.map((c, i) => (
                    <li key={i}>{c}</li>
                  ))}
                </ul>
              </div>

              {activeProblem.hints.length > 0 && (
                <div className="border-t border-[#27272A] pt-3">
                  <button
                    onClick={() => setShowHints((s) => !s)}
                    className="flex items-center gap-1.5 text-xs font-medium text-[#F59E0B] hover:underline"
                  >
                    <Lightbulb className="h-3.5 w-3.5" />
                    {showHints ? "Hide Hints" : "Show Hints"}
                  </button>
                  {showHints && (
                    <ul className="mt-2 space-y-1.5 text-xs text-zinc-300">
                      {activeProblem.hints.map((h, i) => (
                        <li
                          key={i}
                          className="rounded-md border border-[#F59E0B]/20 bg-[#F59E0B]/5 p-2"
                        >
                          {h}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>
          ) : null}
        </Card>

        {/* Right Top (Monaco) + Right Bottom (Execution Console) */}
        <div className="lg:col-span-5 flex lg:h-[calc(100vh-10.5rem)] min-h-[540px] flex-col gap-4">
          {/* Monaco Editor */}
          <Card className="flex min-h-0 flex-[3] flex-col overflow-hidden">
            <div className="flex items-center justify-between border-b border-[#27272A] px-3 py-2">
              <div className="flex items-center gap-2">
                <select
                  value={language}
                  onChange={(e) =>
                    handleLanguageChange(e.target.value as SupportedLanguage)
                  }
                  className="h-8 rounded-md border border-[#27272A] bg-[#09090B] px-2.5 text-xs font-medium text-zinc-100"
                >
                  {(Object.keys(LANGUAGE_LABELS) as SupportedLanguage[]).map(
                    (lang) => (
                      <option key={lang} value={lang}>
                        {LANGUAGE_LABELS[lang]}
                      </option>
                    )
                  )}
                </select>

                <select
                  value={fontSize}
                  onChange={(e) => setFontSize(Number(e.target.value))}
                  className="h-8 rounded-md border border-[#27272A] bg-[#09090B] px-2 text-xs text-zinc-300"
                  title="Editor font size"
                >
                  <option value={13}>13px</option>
                  <option value={14}>14px</option>
                  <option value={16}>16px</option>
                </select>
              </div>

              <Button
                size="sm"
                variant="ghost"
                className="h-8 px-2 text-xs"
                onClick={() =>
                  activeProblem &&
                  setCode(activeProblem.starterCodeJson[language])
                }
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </Button>
            </div>

            <div className="min-h-0 flex-1 bg-[#09090B]">
              <MonacoEditor
                height="100%"
                language={language === "cpp" ? "cpp" : language}
                theme="vs-dark"
                value={code}
                onChange={(val) => setCode(val ?? "")}
                options={{
                  minimap: { enabled: false },
                  fontSize,
                  scrollBeyondLastLine: false,
                  padding: { top: 10 },
                }}
              />
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-[#27272A] px-3 py-2.5">
              <Button
                size="sm"
                variant="secondary"
                disabled={runningMode !== null || !activeProblem}
                onClick={() => handleExecute("sample")}
              >
                {runningMode === "sample" ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Play className="h-3.5 w-3.5" />
                )}
                Run Sample Tests
              </Button>
              <Button
                size="sm"
                variant="emerald"
                disabled={runningMode !== null || !activeProblem}
                onClick={() => handleExecute("submit")}
              >
                {runningMode === "submit" ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Send className="h-3.5 w-3.5" />
                )}
                Submit &amp; Verify
              </Button>
            </div>
          </Card>

          {/* Execution Console & Test Runner */}
          <Card className="flex min-h-0 flex-[2] flex-col overflow-hidden">
            <div className="flex items-center justify-between border-b border-[#27272A] px-4 py-2.5">
              <span className="flex items-center gap-2 text-xs font-semibold text-zinc-200">
                <Terminal className="h-3.5 w-3.5 text-[#10B981]" />
                Execution Console &amp; Test Results
              </span>

              {execResult && (
                <div className="flex items-center gap-3 text-[11px] font-mono text-zinc-400">
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {execResult.executionTimeMs} ms
                  </span>
                  <span className="flex items-center gap-1">
                    <Cpu className="h-3 w-3" />
                    {Math.round(execResult.memoryKb / 1024)} MB
                  </span>
                  <Badge
                    variant={
                      execResult.status === "Accepted" ? "emerald" : "crimson"
                    }
                  >
                    {execResult.status} ({execResult.passedTests}/
                    {execResult.totalTests})
                  </Badge>
                </div>
              )}
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
              {execError && (
                <div className="rounded-lg border border-[#F43F5E]/40 bg-[#F43F5E]/10 p-3 text-xs text-[#F43F5E]">
                  {execError}
                </div>
              )}

              {!execResult && !execError && (
                <p className="text-xs text-zinc-500">
                  Click &ldquo;Run Sample Tests&rdquo; to verify visible cases,
                  or &ldquo;Submit &amp; Verify&rdquo; to run visible and hidden
                  edge cases.
                </p>
              )}

              {execResult?.results.map((r) => (
                <div
                  key={r.index}
                  className={`rounded-lg border p-2.5 font-mono text-[11px] ${
                    r.passed
                      ? "border-[#10B981]/30 bg-[#10B981]/5"
                      : "border-[#F43F5E]/35 bg-[#F43F5E]/5"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 font-semibold text-zinc-200">
                      {r.passed ? (
                        <CheckCircle2 className="h-3.5 w-3.5 text-[#10B981]" />
                      ) : (
                        <XCircle className="h-3.5 w-3.5 text-[#F43F5E]" />
                      )}
                      Case {r.index + 1} {r.isHidden ? "(Hidden)" : "(Sample)"}
                    </span>
                    <span className="text-zinc-400">{r.runtimeMs} ms</span>
                  </div>

                  {!r.passed && (
                    <div className="mt-2 space-y-1 text-zinc-300">
                      {!r.isHidden && (
                        <div>
                          <span className="text-zinc-500">Input: </span>
                          {r.input.replace(/\n/g, " | ")}
                        </div>
                      )}
                      <div>
                        <span className="text-zinc-500">Expected Output: </span>
                        <span className="text-[#10B981]">{r.expectedOutput}</span>
                      </div>
                      <div>
                        <span className="text-zinc-500">Your Output: </span>
                        <span className="text-[#F43F5E]">
                          {r.actualOutput || "(empty)"}
                        </span>
                      </div>
                      {r.stderr && (
                        <pre className="mt-1 whitespace-pre-wrap rounded bg-zinc-950 p-1.5 text-[#F43F5E]">
                          {r.stderr}
                        </pre>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
      </div>
    </AuthGuard>
  );
}
