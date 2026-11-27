"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import {
  Terminal,
  LogIn,
  Loader2,
  Mail,
  Lock,
  Eye,
  EyeOff,
  CheckCircle2,
  Mic,
  Code2,
  FileSearch,
  ArrowRight,
} from "lucide-react";
import { useAppContext } from "@/components/providers/app-context";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

function AuthShowcasePanel() {
  return (
    <div className="relative hidden lg:flex flex-col justify-between overflow-hidden rounded-2xl border border-[#27272A] bg-gradient-to-br from-[#131318] via-[#09090B] to-[#0b1713] p-8">
      {/* Subtle architectural grid & ambient glow */}
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#27272a2e_1px,transparent_1px),linear-gradient(to_bottom,#27272a2e_1px,transparent_1px)] bg-[size:28px_28px]" />
      <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-emerald-500/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-rose-500/10 blur-3xl" />

      <div className="relative z-10">
        <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
          <Terminal className="h-3.5 w-3.5" />
          Shortlist.ai Workspace
        </div>
        <h2 className="mt-5 text-3xl font-bold tracking-tight text-white leading-tight">
          Built for engineers who prepare like it&apos;s{" "}
          <span className="bg-gradient-to-r from-emerald-400 to-teal-300 bg-clip-text text-transparent">
            day one on the job.
          </span>
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-zinc-400">
          Resume diagnostics, hands-free AI video interviews, timed multi-stack
          MCQs, and hidden test-case grading—unified in one workspace.
        </p>
      </div>

      {/* Live Preview Cards Stack */}
      <div className="relative z-10 my-8 space-y-3">
        <motion.div
          initial={{ opacity: 0, x: -12 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.45, delay: 0.1 }}
          className="flex items-center justify-between rounded-xl border border-[#27272A] bg-[#18181B]/90 p-3.5 backdrop-blur-sm"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-rose-500/15 text-[#F43F5E]">
              <FileSearch className="h-4 w-4" />
            </div>
            <div>
              <p className="text-xs font-semibold text-white">
                ATS Match &amp; Bullet Roast
              </p>
              <p className="text-[11px] text-zinc-400">
                40/30/20/10 weighted rubric + copy-paste fixes
              </p>
            </div>
          </div>
          <Badge variant="emerald">91 / 100</Badge>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: -12 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.45, delay: 0.22 }}
          className="flex items-center justify-between rounded-xl border border-[#27272A] bg-[#18181B]/90 p-3.5 backdrop-blur-sm"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-500/15 text-[#F59E0B]">
              <Mic className="h-4 w-4" />
            </div>
            <div>
              <p className="text-xs font-semibold text-white">
                Hands-Free Video Mock Interview
              </p>
              <p className="text-[11px] text-zinc-400">
                Topic-adaptive voice Q&amp;A + live Monaco editor
              </p>
            </div>
          </div>
          <span className="flex items-center gap-1 font-mono text-[11px] text-emerald-400">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            LIVE
          </span>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: -12 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.45, delay: 0.34 }}
          className="flex items-center justify-between rounded-xl border border-[#27272A] bg-[#18181B]/90 p-3.5 backdrop-blur-sm"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-sky-500/15 text-sky-400">
              <Code2 className="h-4 w-4" />
            </div>
            <div>
              <p className="text-xs font-semibold text-white">
                Sandboxed Test-Case Arena
              </p>
              <p className="text-[11px] text-zinc-400">
                Python, JS, Java, C++ against hidden edge cases
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 text-[11px] font-mono text-emerald-400">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Accepted
          </span>
        </motion.div>
      </div>

      <div className="relative z-10 flex items-center justify-between border-t border-[#27272A] pt-4 text-xs text-zinc-400">
        <span>Developed by Sudarshan</span>
        <span className="font-mono text-[11px] text-zinc-500">
          All-in-One Placement Suite
        </span>
      </div>
    </div>
  );
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") || "/ats";
  const { refreshAuth } = useAppContext();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Sign in failed.");
      }
      await refreshAuth();
      router.push(nextPath);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-[calc(100vh-9rem)] items-center justify-center px-4 py-10 sm:px-6">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(16,185,129,0.08),_transparent_55%)]" />

      <div className="relative grid w-full max-w-5xl gap-6 lg:grid-cols-2 lg:items-stretch">
        <AuthShowcasePanel />

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="flex flex-col justify-center rounded-2xl border border-[#27272A] bg-[#18181B]/95 p-7 shadow-2xl sm:p-10"
        >
          <div>
            <div className="inline-flex items-center gap-2 rounded-md border border-[#27272A] bg-[#09090B] px-2.5 py-1 text-[11px] font-mono text-zinc-400">
              <LogIn className="h-3 w-3 text-[#10B981]" />
              Candidate Sign In
            </div>
            <h1 className="mt-4 text-2xl font-bold tracking-tight text-white">
              Welcome back
            </h1>
            <p className="mt-1.5 text-xs text-zinc-400">
              Sign in to resume your ATS scans, live mock interviews, and coding
              streaks.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-7 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                Email Address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="h-11 w-full rounded-lg border border-zinc-700 bg-[#09090B] pl-10 pr-3 text-sm text-zinc-100 placeholder:text-zinc-500 transition-colors focus:border-[#10B981] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="h-11 w-full rounded-lg border border-zinc-700 bg-[#09090B] pl-10 pr-10 text-sm text-zinc-100 placeholder:text-zinc-500 transition-colors focus:border-[#10B981] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-200"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-lg border border-[#F43F5E]/40 bg-[#F43F5E]/10 px-3.5 py-2.5 text-xs text-[#F43F5E]"
              >
                {error}
              </motion.div>
            )}

            <Button
              type="submit"
              variant="emerald"
              size="lg"
              className="w-full"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  Sign In to Workspace
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </Button>
          </form>

          <div className="mt-6 border-t border-[#27272A] pt-5 text-center text-xs text-zinc-400">
            Don&apos;t have an account yet?{" "}
            <Link
              href="/register"
              className="font-semibold text-[#10B981] hover:underline"
            >
              Create free account &rarr;
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center text-xs text-zinc-400">
          Loading...
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
