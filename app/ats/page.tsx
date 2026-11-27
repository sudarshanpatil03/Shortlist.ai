"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  UploadCloud,
  Flame,
  GraduationCap,
  Copy,
  Check,
  AlertTriangle,
  XCircle,
  CheckCircle2,
  ArrowRight,
  Share2,
  X,
  Loader2,
  FileText,
} from "lucide-react";
import { useAppContext } from "@/components/providers/app-context";
import { AuthGuard } from "@/components/auth-guard";
import { PRESET_JDS } from "@/lib/presets";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function AtsRoastPage() {
  const {
    user,
    resumeFileName,
    resumeText,
    jobTitle,
    jobDescription,
    atsAnalysis,
    atsTone,
    setResumeData,
    setJobData,
    setAtsResult,
  } = useAppContext();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [tone, setTone] = useState<"coach" | "roast">(atsTone || "coach");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showShareModal, setShowShareModal] = useState(false);

  const handleFileChange = (file: File | null) => {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setError("PDF file must be 5MB or smaller.");
      return;
    }
    setError(null);
    setSelectedFile(file);
    setResumeData(file.name, resumeText);
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const runAnalysis = async () => {
    setError(null);
    if (!selectedFile && resumeText.trim().length < 40) {
      setError("Please upload a PDF resume (max 5MB) or paste your resume text.");
      return;
    }
    if (jobDescription.trim().length < 30) {
      setError("Please enter a Job Description or pick a 1-click preset JD.");
      return;
    }

    setLoading(true);
    try {
      const form = new FormData();
      if (selectedFile) {
        form.append("file", selectedFile);
      } else {
        form.append("resumeText", resumeText);
        form.append("fileName", resumeFileName || "Resume.pdf");
      }
      form.append("jobTitle", jobTitle);
      form.append("jobDescription", jobDescription);
      form.append("tone", tone);
      if (user?.id) form.append("userId", user.id);

      const res = await fetch("/api/ats-roast", {
        method: "POST",
        body: form,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Analysis failed.");
      }

      setResumeData(data.fileName || resumeFileName || "Resume.pdf", data.resumeText);
      setAtsResult(data.analysis, tone);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const scoreColor = (score: number) =>
    score >= 75
      ? "text-[#10B981]"
      : score >= 55
      ? "text-[#F59E0B]"
      : "text-[#F43F5E]";

  const barColor = (score: number) =>
    score >= 75
      ? "bg-[#10B981]"
      : score >= 55
      ? "bg-[#F59E0B]"
      : "bg-[#F43F5E]";

  return (
    <AuthGuard>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Badge variant="crimson">Module 01</Badge>
              <span className="text-xs font-mono text-zinc-400">
                Hybrid Deterministic + LLM ATS Engine
              </span>
            </div>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Job-Specific ATS Matcher &amp; Resume Roast
            </h1>
          </div>

          <div className="flex items-center gap-2">
            {atsAnalysis && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowShareModal(true)}
              >
                <Share2 className="h-3.5 w-3.5" />
                Share Scorecard
              </Button>
            )}
          </div>
        </div>

      {/* Inputs Grid */}
      <div className="mt-6 grid gap-5 lg:grid-cols-12">
        {/* Left: Resume Upload / Text */}
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>1. Resume Input (PDF max 5MB)</span>
              {resumeFileName && (
                <Badge variant="emerald">
                  <FileText className="h-3 w-3" />
                  {resumeFileName}
                </Badge>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                handleFileChange(e.dataTransfer.files?.[0] ?? null);
              }}
              className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-[#27272A] bg-[#09090B] p-6 text-center transition-colors hover:border-zinc-500"
            >
              <UploadCloud className="h-8 w-8 text-zinc-400" />
              <p className="mt-2 text-sm font-medium text-zinc-200">
                {selectedFile
                  ? `Selected: ${selectedFile.name}`
                  : "Drop Resume PDF here or click to browse"}
              </p>
              <p className="mt-1 text-xs text-zinc-500">
                Supports text-based PDF resumes up to 5MB
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,application/pdf"
                className="hidden"
                onChange={(e) => handleFileChange(e.target.files?.[0] ?? null)}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-400">
                Extracted / Pasted Resume Text
              </label>
              <textarea
                rows={8}
                value={resumeText}
                onChange={(e) => {
                  setSelectedFile(null);
                  setResumeData(resumeFileName || "Pasted_Resume.txt", e.target.value);
                }}
                placeholder="Upload a PDF above or paste your resume bullets here..."
                className="w-full rounded-lg border border-[#27272A] bg-[#09090B] p-3 font-mono text-xs text-zinc-200 placeholder:text-zinc-600 focus:border-[#10B981] focus:outline-none"
              />
            </div>
          </CardContent>
        </Card>

        {/* Right: Target Role, Preset JDs, Tone Toggle */}
        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle>2. Target Job Description &amp; Roast Mode</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* 1-Click Preset JDs */}
            <div>
              <span className="mb-2 block text-xs font-medium text-zinc-400">
                1-Click Preset Job Descriptions:
              </span>
              <div className="flex flex-wrap gap-2">
                {PRESET_JDS.map((jd) => (
                  <Button
                    key={jd.id}
                    type="button"
                    size="sm"
                    variant={jobTitle === jd.title ? "emerald" : "secondary"}
                    onClick={() => setJobData(jd.title, jd.description)}
                  >
                    {jd.title}
                  </Button>
                ))}
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-400">
                  Target Job Role
                </label>
                <input
                  type="text"
                  value={jobTitle}
                  onChange={(e) => setJobData(e.target.value, jobDescription)}
                  className="h-10 w-full rounded-lg border border-[#27272A] bg-[#09090B] px-3 text-sm text-zinc-100 focus:border-[#10B981] focus:outline-none"
                  placeholder="e.g. SDE-1 Full Stack Engineer"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-400">
                  Feedback Mode
                </label>
                <div className="grid grid-cols-2 gap-1.5 rounded-lg border border-[#27272A] bg-[#09090B] p-1">
                  <button
                    type="button"
                    onClick={() => setTone("coach")}
                    className={`flex items-center justify-center gap-1.5 rounded-md py-1.5 text-xs font-medium transition-colors ${
                      tone === "coach"
                        ? "bg-[#10B981] text-zinc-950"
                        : "text-zinc-400 hover:text-zinc-200"
                    }`}
                  >
                    <GraduationCap className="h-3.5 w-3.5" />
                    ATS Coach
                  </button>
                  <button
                    type="button"
                    onClick={() => setTone("roast")}
                    className={`flex items-center justify-center gap-1.5 rounded-md py-1.5 text-xs font-medium transition-colors ${
                      tone === "roast"
                        ? "bg-[#F43F5E] text-white"
                        : "text-zinc-400 hover:text-zinc-200"
                    }`}
                  >
                    <Flame className="h-3.5 w-3.5" />
                    Brutal Roast
                  </button>
                </div>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-400">
                Full Job Description (JD)
              </label>
              <textarea
                rows={6}
                value={jobDescription}
                onChange={(e) => setJobData(jobTitle, e.target.value)}
                placeholder="Paste the full Job Description requirements here..."
                className="w-full rounded-lg border border-[#27272A] bg-[#09090B] p-3 text-xs leading-relaxed text-zinc-200 placeholder:text-zinc-600 focus:border-[#10B981] focus:outline-none"
              />
            </div>

            {error && (
              <div className="rounded-lg border border-[#F43F5E]/40 bg-[#F43F5E]/10 px-3 py-2 text-xs text-[#F43F5E]">
                {error}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <span className="text-xs text-zinc-500">
                Weights: Skills 40% • Relevance 30% • Impact 20% • Format 10%
              </span>
              <Button
                variant={tone === "roast" ? "crimson" : "emerald"}
                onClick={runAnalysis}
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Scanning Resume...
                  </>
                ) : tone === "roast" ? (
                  <>
                    <Flame className="h-4 w-4" />
                    Roast My Resume
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-4 w-4" />
                    Analyze ATS Match
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Results Section */}
      {atsAnalysis && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-8 space-y-6"
        >
          {/* Top Summary & 4-Pillar Breakdown */}
          <Card>
            <CardContent className="p-6">
              <div className="grid gap-6 lg:grid-cols-12 lg:items-center">
                <div className="lg:col-span-5 flex items-center gap-6">
                  <div className="flex h-28 w-28 shrink-0 flex-col items-center justify-center rounded-2xl border border-[#27272A] bg-[#09090B]">
                    <span
                      className={`font-mono text-4xl font-bold ${scoreColor(
                        atsAnalysis.atsScore
                      )}`}
                    >
                      {atsAnalysis.atsScore}
                    </span>
                    <span className="text-[11px] font-mono uppercase text-zinc-500">
                      ATS / 100
                    </span>
                  </div>

                  <div>
                    <Badge
                      variant={
                        atsAnalysis.atsScore >= 75
                          ? "emerald"
                          : atsAnalysis.atsScore >= 55
                          ? "amber"
                          : "crimson"
                      }
                    >
                      {atsAnalysis.verdict}
                    </Badge>
                    <p className="mt-2.5 text-sm leading-relaxed text-zinc-300">
                      {atsAnalysis.summary}
                    </p>
                  </div>
                </div>

                {/* Weighted Breakdown Bars */}
                <div className="lg:col-span-7 grid gap-3 sm:grid-cols-2">
                  {[
                    {
                      label: "Hard Skills Match (40%)",
                      val: atsAnalysis.breakdown.hardSkillsScore,
                    },
                    {
                      label: "Project / Exp Relevance (30%)",
                      val: atsAnalysis.breakdown.experienceRelevanceScore,
                    },
                    {
                      label: "Quantified Impact (20%)",
                      val: atsAnalysis.breakdown.quantifiedImpactScore,
                    },
                    {
                      label: "Formatting & Completeness (10%)",
                      val: atsAnalysis.breakdown.formattingScore,
                    },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="rounded-lg border border-[#27272A] bg-[#09090B] p-3"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-zinc-400">{item.label}</span>
                        <span className={`font-mono font-bold ${scoreColor(item.val)}`}>
                          {item.val}%
                        </span>
                      </div>
                      <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-zinc-800">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${item.val}%` }}
                          transition={{ duration: 0.6 }}
                          className={`h-full rounded-full ${barColor(item.val)}`}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 3-Column Actionable Gap Breakdown */}
          <div className="grid gap-5 lg:grid-cols-3">
            {/* Column 1: Missing Keywords (Red Badges) */}
            <Card className="border-[#F43F5E]/30">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-[#F43F5E]">
                  <XCircle className="h-4 w-4" />
                  1. Missing Keywords ({atsAnalysis.missingKeywords.length})
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-xs text-zinc-400">
                  Exact tools, frameworks, and domain terms present in the JD
                  but absent from your resume:
                </p>
                <div className="flex flex-wrap gap-2">
                  {atsAnalysis.missingKeywords.length > 0 ? (
                    atsAnalysis.missingKeywords.map((kw) => (
                      <Badge key={kw} variant="crimson">
                        {kw}
                      </Badge>
                    ))
                  ) : (
                    <Badge variant="emerald">All core JD keywords matched!</Badge>
                  )}
                </div>

                {atsAnalysis.matchedKeywords.length > 0 && (
                  <div className="border-t border-[#27272A] pt-3">
                    <p className="mb-2 text-xs font-medium text-zinc-400">
                      Matched Keywords ({atsAnalysis.matchedKeywords.length}):
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {atsAnalysis.matchedKeywords.map((kw) => (
                        <Badge key={kw} variant="emerald">
                          {kw}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Column 2: What Is Lacking (Amber Cards) */}
            <Card className="border-[#F59E0B]/30">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-[#F59E0B]">
                  <AlertTriangle className="h-4 w-4" />
                  2. What Is Lacking
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {atsAnalysis.lackingAreas.map((gap, i) => (
                  <div
                    key={i}
                    className="rounded-lg border border-[#F59E0B]/25 bg-[#F59E0B]/5 p-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-zinc-100">
                        {gap.title}
                      </span>
                      <Badge variant="amber">{gap.severity}</Badge>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-zinc-300">
                      {gap.detail}
                    </p>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Column 3: What to Add — Ready-to-Paste Fixes (Green Cards) */}
            <Card className="border-[#10B981]/30">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-[#10B981]">
                  <CheckCircle2 className="h-4 w-4" />
                  3. Ready-to-Paste Fixes
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {atsAnalysis.recommendedAdditions.map((fix, i) => (
                  <div
                    key={i}
                    className="rounded-lg border border-[#10B981]/25 bg-[#10B981]/5 p-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-mono font-semibold text-[#10B981]">
                        {fix.section}
                      </span>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 px-2 text-xs"
                        onClick={() => handleCopy(`fix-${i}`, fix.bullet)}
                      >
                        {copiedId === `fix-${i}` ? (
                          <>
                            <Check className="h-3 w-3 text-[#10B981]" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" />
                            Copy
                          </>
                        )}
                      </Button>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-zinc-100">
                      &ldquo;{fix.bullet}&rdquo;
                    </p>
                    <p className="mt-1.5 text-[11px] text-zinc-400">
                      Why: {fix.reason}
                    </p>
                  </div>
                ))}

                {/* Recommended Skills Section Patch */}
                <div className="rounded-lg border border-[#10B981]/40 bg-[#09090B] p-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#10B981]">
                      Skills Section Patch
                    </span>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-7 px-2 text-xs"
                      onClick={() =>
                        handleCopy("skills-patch", atsAnalysis.skillsPatch)
                      }
                    >
                      {copiedId === "skills-patch" ? (
                        <>
                          <Check className="h-3 w-3 text-[#10B981]" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" />
                          Copy
                        </>
                      )}
                    </Button>
                  </div>
                  <p className="mt-1.5 font-mono text-[11px] leading-relaxed text-zinc-300">
                    {atsAnalysis.skillsPatch}
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Bullet-by-Bullet Roast */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Flame className="h-4 w-4 text-[#F43F5E]" />
                Bullet-by-Bullet Roast &amp; Before/After Rewrites
              </CardTitle>
              <Link href="/interview">
                <Button variant="emerald" size="sm">
                  Launch JD-Aware Mock Interview
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </Link>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-2">
              {atsAnalysis.bulletRoasts.map((b, i) => (
                <div
                  key={i}
                  className="rounded-xl border border-[#27272A] bg-[#09090B] p-4 space-y-3"
                >
                  <div>
                    <Badge variant="crimson">Before (Weak)</Badge>
                    <p className="mt-1.5 text-xs text-zinc-400 line-through decoration-[#F43F5E]/60">
                      {b.original}
                    </p>
                  </div>
                  <div className="rounded-md border border-[#F43F5E]/25 bg-[#F43F5E]/5 px-3 py-2 text-xs text-zinc-200">
                    <span className="font-semibold text-[#F43F5E]">Roast: </span>
                    {b.roast}
                  </div>
                  <div>
                    <div className="flex items-center justify-between">
                      <Badge variant="emerald">After (10/10 Rewrite)</Badge>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-6 px-2 text-xs"
                        onClick={() => handleCopy(`roast-${i}`, b.improved)}
                      >
                        {copiedId === `roast-${i}` ? (
                          <Check className="h-3 w-3 text-[#10B981]" />
                        ) : (
                          <Copy className="h-3 w-3" />
                        )}
                      </Button>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-zinc-100">
                      {b.improved}
                    </p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Shareable Scorecard Modal */}
      <AnimatePresence>
        {showShareModal && atsAnalysis && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              className="w-full max-w-lg rounded-2xl border border-[#27272A] bg-[#18181B] p-6 shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Flame className="h-5 w-5 text-[#F43F5E]" />
                  <span className="font-bold text-white">
                    PrepForge AI Scorecard
                  </span>
                </div>
                <button
                  onClick={() => setShowShareModal(false)}
                  className="rounded-md p-1 text-zinc-400 hover:bg-zinc-800 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 rounded-xl border border-[#27272A] bg-[#09090B] p-5 text-center">
                <p className="text-xs font-mono uppercase text-zinc-500">
                  Target Role: {jobTitle}
                </p>
                <div
                  className={`mt-2 font-mono text-5xl font-bold ${scoreColor(
                    atsAnalysis.atsScore
                  )}`}
                >
                  {atsAnalysis.atsScore}/100
                </div>
                <p className="mt-2 text-sm font-semibold text-zinc-100">
                  {atsAnalysis.verdict}
                </p>
                <div className="mt-4 flex justify-center gap-4 text-xs text-zinc-400">
                  <span>Skills: {atsAnalysis.breakdown.hardSkillsScore}%</span>
                  <span>Impact: {atsAnalysis.impactScore}%</span>
                  <span>
                    Missing: {atsAnalysis.missingKeywords.length} terms
                  </span>
                </div>
              </div>

              <div className="mt-4 flex justify-end gap-2">
                <Button
                  variant="emerald"
                  size="sm"
                  onClick={() =>
                    handleCopy(
                      "share-summary",
                      `PrepForge AI ATS Scorecard (${jobTitle}): ${atsAnalysis.atsScore}/100 — ${atsAnalysis.verdict}. Missing keywords: ${atsAnalysis.missingKeywords.join(", ")}`
                    )
                  }
                >
                  {copiedId === "share-summary" ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      Copied Summary
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copy Shareable Summary
                    </>
                  )}
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      </div>
    </AuthGuard>
  );
}
