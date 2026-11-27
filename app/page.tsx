"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  FileSearch,
  Mic,
  BrainCircuit,
  Code2,
  ArrowRight,
  Terminal,
  ShieldCheck,
  UserPlus,
  LogIn,
  Zap,
  CheckCircle2,
  Video,
  Sparkles,
} from "lucide-react";
import { useAppContext } from "@/components/providers/app-context";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const PILLARS = [
  {
    href: "/ats",
    title: "ATS Matcher & Resume Roast",
    subtitle: "01 / RESUME DIAGNOSTICS",
    description:
      "Upload your PDF resume + target JD. Get a hybrid 40/30/20/10 ATS score, missing keyword map, copy-paste bullet fixes, and brutal Tech Lead roast.",
    icon: FileSearch,
    accent: "text-[#F43F5E]",
    glow: "group-hover:border-[#F43F5E]/50 group-hover:shadow-[0_0_30px_rgba(244,63,94,0.08)]",
    tags: ["PDF Parse", "40/30/20/10 Rubric", "3-Col Fixes"],
  },
  {
    href: "/interview",
    title: "Live Video & Code AI Interview",
    subtitle: "02 / VOICE + WEBCAM STUDIO",
    description:
      "Topic-adaptive & JD-aware AI interviewer with live webcam feed, hands-free voice auto-submit, embedded Monaco editor, and filler-word scorecard.",
    icon: Mic,
    accent: "text-[#F59E0B]",
    glow: "group-hover:border-[#F59E0B]/50 group-hover:shadow-[0_0_30px_rgba(245,158,11,0.08)]",
    tags: ["Hands-Free Voice", "Auto Topic Qs", "10/10 Ideal Diffs"],
  },
  {
    href: "/mcq",
    title: "Multi-Language MCQ Arena",
    subtitle: "03 / TIMED CONCEPT DRILLS",
    description:
      "Drill curated & AI-generated MCQs across DSA, JS/TS, Python, Java, C++, SQL, and HTML/CSS with countdown timers and topic accuracy tracking.",
    icon: BrainCircuit,
    accent: "text-[#10B981]",
    glow: "group-hover:border-[#10B981]/50 group-hover:shadow-[0_0_30px_rgba(16,185,129,0.08)]",
    tags: ["Normal / Inter / Hard", "Auto-Gen by Topic", "Code Snippets"],
  },
  {
    href: "/coding",
    title: "Live Coding & Test-Case Sandbox",
    subtitle: "04 / AUTOMATED GRADER",
    description:
      "Solve classic DSA problems in Python, JavaScript, Java, or C++ inside Monaco Editor and verify against visible & hidden test cases.",
    icon: Code2,
    accent: "text-sky-400",
    glow: "group-hover:border-sky-400/50 group-hover:shadow-[0_0_30px_rgba(56,189,248,0.08)]",
    tags: ["13+ DSA Problems", "4 Languages", "Hidden Test Cases"],
  },
];

export default function HomePage() {
  const { user, atsAnalysis, solvedSlugs, mcqStreak } = useAppContext();

  return (
    <div className="relative overflow-hidden">
      {/* Subtle architectural grid & ambient glow */}
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#27272a24_1px,transparent_1px),linear-gradient(to_bottom,#27272a24_1px,transparent_1px)] bg-[size:40px_40px] [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_80%)]" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(16,185,129,0.12),_transparent_55%)]" />

      <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-20">
        {/* Split Hero */}
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="lg:col-span-7"
          >
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#27272A] bg-[#18181B]/90 px-3.5 py-1.5 text-xs font-medium text-zinc-300 shadow-sm">
              <Terminal className="h-3.5 w-3.5 text-[#10B981]" />
              <span>Shortlist.ai • Technical Placement Suite</span>
              <Badge variant="emerald" className="ml-1">
                v2.0
              </Badge>
            </div>

            <h1 className="text-4xl font-bold tracking-tight text-white sm:text-6xl leading-[1.08]">
              Forge Your Resume. Ace Every{" "}
              <span className="bg-gradient-to-r from-[#10B981] via-emerald-300 to-sky-400 bg-clip-text text-transparent">
                Technical Round.
              </span>
            </h1>

            <p className="mt-5 max-w-2xl text-base text-zinc-400 sm:text-lg leading-relaxed">
              Built for software engineers preparing for high-bar placements:
              audit your resume against real Job Descriptions, practice
              hands-free webcam &amp; voice AI interviews, drill multi-language
              MCQs, and pass hidden DSA test cases.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              {user ? (
                <>
                  <Link href="/ats">
                    <Button
                      variant="emerald"
                      size="lg"
                      className="shadow-lg shadow-emerald-500/15"
                    >
                      Open ATS &amp; Resume Roast
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                  <Link href="/interview">
                    <Button variant="secondary" size="lg">
                      <Video className="h-4 w-4 text-[#F59E0B]" />
                      Launch Video Interview
                    </Button>
                  </Link>
                </>
              ) : (
                <>
                  <Link href="/register">
                    <Button
                      variant="emerald"
                      size="lg"
                      className="shadow-lg shadow-emerald-500/15"
                    >
                      <UserPlus className="h-4 w-4" />
                      Create Free Account
                    </Button>
                  </Link>
                  <Link href="/login">
                    <Button variant="secondary" size="lg">
                      <LogIn className="h-4 w-4" />
                      Sign In
                    </Button>
                  </Link>
                </>
              )}
            </div>

            {user && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-6 inline-flex flex-wrap items-center gap-3 rounded-xl border border-[#10B981]/30 bg-[#10B981]/10 px-4 py-2.5 text-xs text-zinc-200"
              >
                <span className="font-semibold text-[#10B981]">
                  {user.name}
                </span>
                <span className="text-zinc-500">•</span>
                <span>
                  XP:{" "}
                  <strong className="font-mono text-white">
                    {user.xpPoints}
                  </strong>
                </span>
                {atsAnalysis && (
                  <>
                    <span className="text-zinc-500">•</span>
                    <span>
                      Last ATS:{" "}
                      <strong className="font-mono text-white">
                        {atsAnalysis.atsScore}/100
                      </strong>
                    </span>
                  </>
                )}
                <span className="text-zinc-500">•</span>
                <span>
                  MCQ Streak:{" "}
                  <strong className="font-mono text-white">{mcqStreak}</strong>
                </span>
                <span className="text-zinc-500">•</span>
                <span>
                  Solved:{" "}
                  <strong className="font-mono text-white">
                    {solvedSlugs.length}
                  </strong>
                </span>
              </motion.div>
            )}
          </motion.div>

          {/* Right Live Interactive Workspace Preview */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.12 }}
            className="lg:col-span-5"
          >
            <div className="relative rounded-2xl border border-[#27272A] bg-[#18181B]/95 p-5 shadow-2xl">
              <div className="flex items-center justify-between border-b border-[#27272A] pb-3">
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#F43F5E]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#F59E0B]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#10B981]" />
                </div>
                <span className="font-mono text-[11px] text-zinc-500">
                  Live Assessment Overview
                </span>
              </div>

              <div className="mt-4 space-y-3">
                <div className="rounded-xl border border-[#27272A] bg-[#09090B] p-3.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-zinc-200">
                      1. Hybrid ATS Evaluation
                    </span>
                    <Badge variant="emerald">Weighted 40/30/20/10</Badge>
                  </div>
                  <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-zinc-800">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: "86%" }}
                      transition={{ duration: 1, delay: 0.35 }}
                      className="h-full rounded-full bg-gradient-to-r from-[#10B981] to-teal-400"
                    />
                  </div>
                </div>

                <div className="rounded-xl border border-[#27272A] bg-[#09090B] p-3.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-2 font-medium text-zinc-200">
                      <Sparkles className="h-3.5 w-3.5 text-[#F59E0B]" />
                      2. Adaptive AI Video Interview
                    </span>
                    <span className="font-mono text-[11px] text-emerald-400">
                      Hands-free Voice
                    </span>
                  </div>
                  <p className="mt-1.5 text-[11px] text-zinc-400">
                    Topic-aware follow-ups + live Monaco code pad + 10/10
                    ideal answer comparisons.
                  </p>
                </div>

                <div className="rounded-xl border border-[#27272A] bg-[#09090B] p-3.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-zinc-200">
                      3. Hidden Test-Case Sandbox
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[#10B981]">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      5/5 Passed (32ms)
                    </span>
                  </div>
                  <pre className="mt-2 font-mono text-[11px] text-zinc-400">
                    {`> python3 main.py  [Accepted • 14 MB]`}
                  </pre>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* 4 Core Pillars Grid */}
        <div className="mt-16 grid gap-5 md:grid-cols-2">
          {PILLARS.map((pillar, idx) => {
            const Icon = pillar.icon;
            return (
              <motion.div
                key={pillar.href}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: 0.1 + idx * 0.06 }}
                whileHover={{ y: -3 }}
                className="group"
              >
                <Link href={pillar.href} className="block h-full">
                  <Card
                    className={`h-full transition-all duration-200 ${pillar.glow}`}
                  >
                    <CardContent className="flex h-full flex-col justify-between p-6">
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                            {pillar.subtitle}
                          </span>
                          <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#27272A] bg-[#09090B] transition-transform duration-200 group-hover:scale-105">
                            <Icon className={`h-5 w-5 ${pillar.accent}`} />
                          </div>
                        </div>

                        <h2 className="mt-4 text-xl font-semibold text-zinc-100">
                          {pillar.title}
                        </h2>
                        <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                          {pillar.description}
                        </p>
                      </div>

                      <div className="mt-6 flex items-center justify-between border-t border-[#27272A] pt-4">
                        <div className="flex flex-wrap gap-1.5">
                          {pillar.tags.map((tag) => (
                            <Badge key={tag} variant="neutral">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-zinc-300 transition-transform group-hover:translate-x-0.5 group-hover:text-white">
                          Open <ArrowRight className="h-3.5 w-3.5" />
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              </motion.div>
            );
          })}
        </div>

        {/* Engineering Guarantees Footer Strip */}
        <div className="mt-12 grid gap-4 rounded-xl border border-[#27272A] bg-[#18181B]/70 p-5 sm:grid-cols-3">
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#10B981]" />
            <div>
              <p className="text-sm font-medium text-zinc-200">
                Private &amp; Secure Workspace
              </p>
              <p className="text-xs text-zinc-400">
                Your uploaded resumes, interview transcripts, and scores stay
                private to your account.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Terminal className="mt-0.5 h-5 w-5 shrink-0 text-[#F59E0B]" />
            <div>
              <p className="text-sm font-medium text-zinc-200">
                Automated Code Grading
              </p>
              <p className="text-xs text-zinc-400">
                Run and verify Python, JavaScript, Java, and C++ solutions
                against hidden edge cases.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Zap className="mt-0.5 h-5 w-5 shrink-0 text-sky-400" />
            <div>
              <p className="text-sm font-medium text-zinc-200">
                Persistent Progress Tracking
              </p>
              <p className="text-xs text-zinc-400">
                Every ATS scan, mock interview scorecard, MCQ streak, and
                accepted submission saves directly to your account.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
