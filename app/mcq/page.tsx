"use client";

import React, { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  BrainCircuit,
  Sparkles,
  Clock,
  CheckCircle2,
  XCircle,
  ChevronRight,
  RotateCcw,
  Flame,
  Loader2,
} from "lucide-react";
import { useAppContext } from "@/components/providers/app-context";
import { AuthGuard } from "@/components/auth-guard";
import type { McqQuestionItem } from "@/lib/schemas";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const CATEGORIES = [
  "All",
  "DSA (Arrays, Trees, DP, Graphs)",
  "HTML & CSS",
  "JavaScript / TypeScript",
  "Python",
  "Java",
  "C++",
  "SQL",
] as const;

const DIFFICULTIES = ["All", "Normal", "Intermediate", "Hard"] as const;

export default function McqArenaPage() {
  const { mcqStreak, recordMcqAnswer } = useAppContext();

  const [category, setCategory] = useState<string>("All");
  const [difficulty, setDifficulty] = useState<string>("All");
  const [autoGenerateOnTopic, setAutoGenerateOnTopic] = useState<boolean>(true);
  const [questions, setQuestions] = useState<McqQuestionItem[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [timerSeconds, setTimerSeconds] = useState(45);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  // Topic-wise accuracy map
  const [topicStats, setTopicStats] = useState<
    Record<string, { attempted: number; correct: number }>
  >({});

  const fetchQuestions = useCallback(
    async (cat: string, diff: string, shouldAutoGen: boolean) => {
      setLoading(true);
      try {
        if (shouldAutoGen && cat !== "All") {
          const targetDiff = diff === "All" ? "Intermediate" : diff;
          const genRes = await fetch("/api/mcq/generate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              category: cat,
              difficulty: targetDiff,
              count: 10,
            }),
          });
          const genData = await genRes.json();
          if (genRes.ok && genData.questions?.length > 0) {
            setQuestions(genData.questions);
            setCurrentIdx(0);
            setSelectedOption(null);
            setTimerSeconds(45);
            return;
          }
        }

        const params = new URLSearchParams();
        if (cat !== "All") params.set("category", cat);
        if (diff !== "All") params.set("difficulty", diff);
        const res = await fetch(`/api/mcq?${params.toString()}`);
        const data = await res.json();
        setQuestions(data.questions ?? []);
        setCurrentIdx(0);
        setSelectedOption(null);
        setTimerSeconds(45);
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    fetchQuestions(category, difficulty, autoGenerateOnTopic);
  }, [category, difficulty, autoGenerateOnTopic, fetchQuestions]);

  // Countdown timer per unanswered question
  useEffect(() => {
    if (loading || selectedOption !== null || questions.length === 0) return;
    if (timerSeconds <= 0) {
      setSelectedOption(-1); // Timed out
      recordMcqAnswer(false);
      return;
    }
    const id = setTimeout(() => setTimerSeconds((t) => t - 1), 1000);
    return () => clearTimeout(id);
  }, [timerSeconds, loading, selectedOption, questions.length, recordMcqAnswer]);

  const currentQuestion = questions[currentIdx];

  const handleSelectOption = (idx: number) => {
    if (selectedOption !== null || !currentQuestion) return;
    setSelectedOption(idx);
    const isCorrect = idx === currentQuestion.correctIndex;
    recordMcqAnswer(isCorrect);

    setTopicStats((prev) => {
      const existing = prev[currentQuestion.category] ?? {
        attempted: 0,
        correct: 0,
      };
      return {
        ...prev,
        [currentQuestion.category]: {
          attempted: existing.attempted + 1,
          correct: existing.correct + (isCorrect ? 1 : 0),
        },
      };
    });
  };

  const handleNext = () => {
    if (currentIdx + 1 < questions.length) {
      setCurrentIdx((i) => i + 1);
      setSelectedOption(null);
      setTimerSeconds(45);
    } else {
      setCurrentIdx(0);
      setSelectedOption(null);
      setTimerSeconds(45);
    }
  };

  const handleAiGenerate = async () => {
    setGenerating(true);
    try {
      const targetCat =
        category === "All" ? "DSA (Arrays, Trees, DP, Graphs)" : category;
      const targetDiff = difficulty === "All" ? "Intermediate" : difficulty;

      const res = await fetch("/api/mcq/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category: targetCat,
          difficulty: targetDiff,
          count: 10,
        }),
      });
      const data = await res.json();
      if (data.questions?.length > 0) {
        setQuestions(data.questions);
        setCurrentIdx(0);
        setSelectedOption(null);
        setTimerSeconds(45);
      }
    } finally {
      setGenerating(false);
    }
  };

  return (
    <AuthGuard>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Badge variant="emerald">Module 03</Badge>
            <span className="text-xs font-mono text-zinc-400">
              35+ Curated Questions + AI Fresh 10-Set Generator
            </span>
          </div>
          <h1 className="mt-1.5 text-2xl font-bold text-white sm:text-3xl">
            Multi-Language &amp; DSA MCQ Practice Arena
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="amber" className="h-9 px-3 text-xs">
            <Flame className="h-3.5 w-3.5" />
            Streak: {mcqStreak}
          </Badge>
          <Button
            variant={autoGenerateOnTopic ? "secondary" : "outline"}
            size="sm"
            onClick={() => setAutoGenerateOnTopic((v) => !v)}
          >
            <Sparkles
              className={`h-3.5 w-3.5 ${
                autoGenerateOnTopic ? "text-[#10B981]" : "text-zinc-400"
              }`}
            />
            Auto-Gen by Topic: {autoGenerateOnTopic ? "ON" : "OFF"}
          </Button>
          <Button
            variant="emerald"
            size="sm"
            onClick={handleAiGenerate}
            disabled={generating}
          >
            {generating ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Sparkles className="h-3.5 w-3.5" />
            )}
            AI Generate Fresh Set (10 Questions)
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="mt-6 flex flex-col gap-3 rounded-xl border border-[#27272A] bg-[#18181B] p-4">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-2 text-xs font-medium text-zinc-400">Topic:</span>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                category === cat
                  ? "bg-[#10B981] text-zinc-950"
                  : "bg-[#09090B] text-zinc-400 hover:text-zinc-200 border border-[#27272A]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-2 text-xs font-medium text-zinc-400">
            Difficulty:
          </span>
          {DIFFICULTIES.map((diff) => (
            <button
              key={diff}
              onClick={() => setDifficulty(diff)}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                difficulty === diff
                  ? "bg-zinc-100 text-zinc-950"
                  : "bg-[#09090B] text-zinc-400 hover:text-zinc-200 border border-[#27272A]"
              }`}
            >
              {diff}
            </button>
          ))}
        </div>
      </div>

      {/* Quiz Area + Topic Accuracy Sidebar */}
      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          {loading ? (
            <Card className="flex h-80 items-center justify-center">
              <Loader2 className="h-6 w-6 animate-spin text-[#10B981]" />
            </Card>
          ) : !currentQuestion ? (
            <Card className="p-8 text-center">
              <p className="text-sm text-zinc-400">
                No questions found for this filter. Click &ldquo;AI Generate Fresh
                Set&rdquo; above!
              </p>
            </Card>
          ) : (
            <motion.div
              key={`${currentIdx}-${currentQuestion.question}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Card>
                <CardHeader className="border-b border-[#27272A] flex flex-row items-center justify-between space-y-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs text-zinc-400">
                      Question {currentIdx + 1} / {questions.length}
                    </span>
                    <Badge variant="neutral">{currentQuestion.category}</Badge>
                    <Badge
                      variant={
                        currentQuestion.difficulty === "Normal"
                          ? "emerald"
                          : currentQuestion.difficulty === "Intermediate"
                          ? "amber"
                          : "crimson"
                      }
                    >
                      {currentQuestion.difficulty}
                    </Badge>
                  </div>

                  <div
                    className={`flex items-center gap-1.5 font-mono text-xs font-semibold ${
                      timerSeconds <= 10 ? "text-[#F43F5E]" : "text-zinc-300"
                    }`}
                  >
                    <Clock className="h-3.5 w-3.5" />
                    {timerSeconds}s
                  </div>
                </CardHeader>

                <CardContent className="p-6 space-y-5">
                  <h2 className="text-base font-medium leading-relaxed text-zinc-100 sm:text-lg">
                    {currentQuestion.question}
                  </h2>

                  {currentQuestion.codeSnippet && (
                    <pre className="overflow-x-auto rounded-lg border border-[#27272A] bg-[#09090B] p-4 font-mono text-xs leading-relaxed text-emerald-300">
                      <code>{currentQuestion.codeSnippet}</code>
                    </pre>
                  )}

                  <div className="space-y-2.5">
                    {currentQuestion.options.map((opt, idx) => {
                      const isAnswered = selectedOption !== null;
                      const isCorrect = idx === currentQuestion.correctIndex;
                      const isChosen = idx === selectedOption;

                      let btnStyle =
                        "border-[#27272A] bg-[#09090B] text-zinc-200 hover:border-zinc-500";
                      if (isAnswered) {
                        if (isCorrect) {
                          btnStyle =
                            "border-[#10B981] bg-[#10B981]/15 text-[#10B981]";
                        } else if (isChosen) {
                          btnStyle =
                            "border-[#F43F5E] bg-[#F43F5E]/15 text-[#F43F5E]";
                        } else {
                          btnStyle =
                            "border-[#27272A] bg-[#09090B] text-zinc-500";
                        }
                      }

                      return (
                        <button
                          key={idx}
                          disabled={isAnswered}
                          onClick={() => handleSelectOption(idx)}
                          className={`flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left text-sm transition-all ${btnStyle}`}
                        >
                          <div className="flex items-center gap-3">
                            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-current font-mono text-xs">
                              {String.fromCharCode(65 + idx)}
                            </span>
                            <span>{opt}</span>
                          </div>
                          {isAnswered && isCorrect && (
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#10B981]" />
                          )}
                          {isAnswered && isChosen && !isCorrect && (
                            <XCircle className="h-4 w-4 shrink-0 text-[#F43F5E]" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {selectedOption !== null && (
                    <motion.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="rounded-xl border border-[#27272A] bg-[#09090B] p-4"
                    >
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#10B981]">
                        {selectedOption === -1
                          ? "Time Expired — Explanation"
                          : "Explanation"}
                      </p>
                      <p className="mt-1.5 text-xs leading-relaxed text-zinc-300">
                        {currentQuestion.explanation}
                      </p>
                      <div className="mt-4 flex justify-end">
                        <Button size="sm" variant="emerald" onClick={handleNext}>
                          {currentIdx + 1 < questions.length
                            ? "Next Question"
                            : "Restart Set"}
                          <ChevronRight className="h-4 w-4" />
                        </Button>
                      </div>
                    </motion.div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          )}
        </div>

        {/* Right Sidebar: Topic Accuracy Tracker */}
        <Card className="lg:col-span-4 h-fit">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-sm">
              <BrainCircuit className="h-4 w-4 text-[#10B981]" />
              Topic-Wise Accuracy
            </CardTitle>
            {Object.keys(topicStats).length > 0 && (
              <Button
                size="sm"
                variant="ghost"
                className="h-7 px-2 text-xs"
                onClick={() => setTopicStats({})}
              >
                <RotateCcw className="h-3 w-3" />
                Reset
              </Button>
            )}
          </CardHeader>
          <CardContent className="space-y-3">
            {Object.keys(topicStats).length === 0 ? (
              <p className="text-xs text-zinc-500">
                Answer questions to track accuracy per topic and difficulty.
              </p>
            ) : (
              Object.entries(topicStats).map(([topic, stat]) => {
                const pct = Math.round((stat.correct / stat.attempted) * 100);
                return (
                  <div
                    key={topic}
                    className="rounded-lg border border-[#27272A] bg-[#09090B] p-3"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="truncate font-medium text-zinc-200">
                        {topic}
                      </span>
                      <span className="font-mono text-[#10B981]">
                        {stat.correct}/{stat.attempted} ({pct}%)
                      </span>
                    </div>
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
                      <div
                        className="h-full bg-[#10B981]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>
      </div>
      </div>
    </AuthGuard>
  );
}
