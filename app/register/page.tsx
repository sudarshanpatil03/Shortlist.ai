"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Terminal,
  UserPlus,
  Loader2,
  Mail,
  Lock,
  User as UserIcon,
  Briefcase,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
} from "lucide-react";
import { useAppContext } from "@/components/providers/app-context";
import { Button } from "@/components/ui/button";

export default function RegisterPage() {
  const router = useRouter();
  const { refreshAuth } = useAppContext();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [targetRole, setTargetRole] = useState("Software Engineer (SDE-1)");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, targetRole, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Registration failed.");
      }
      await refreshAuth();
      router.push("/ats");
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
        {/* Left Highlight Panel */}
        <div className="relative hidden lg:flex flex-col justify-between overflow-hidden rounded-2xl border border-[#27272A] bg-gradient-to-br from-[#131318] via-[#09090B] to-[#0d1915] p-8">
          <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#27272a2e_1px,transparent_1px),linear-gradient(to_bottom,#27272a2e_1px,transparent_1px)] bg-[size:28px_28px]" />
          <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-emerald-500/15 blur-3xl" />

          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
              <Terminal className="h-3.5 w-3.5" />
              Start Your Placement Sprint
            </div>
            <h2 className="mt-5 text-3xl font-bold tracking-tight text-white leading-tight">
              One workspace from{" "}
              <span className="bg-gradient-to-r from-emerald-400 to-sky-400 bg-clip-text text-transparent">
                resume scan to offer call.
              </span>
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-zinc-400">
              Create your personal PrepForge AI account to store resume versions,
              track ATS improvements, and benchmark every coding &amp; voice
              interview round.
            </p>
          </div>

          <div className="relative z-10 my-8 space-y-3.5">
            {[
              "Hybrid ATS resume scoring with ready-to-paste bullet fixes",
              "Hands-free webcam & voice AI mock interviews by topic",
              "Topic-wise MCQ streaks & AI-generated 10-question drills",
              "Multi-language Monaco sandbox with hidden test-case grading",
            ].map((item, idx) => (
              <motion.div
                key={item}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 + idx * 0.08 }}
                className="flex items-start gap-2.5 rounded-xl border border-[#27272A] bg-[#18181B]/80 px-3.5 py-2.5 text-xs text-zinc-200"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#10B981]" />
                <span>{item}</span>
              </motion.div>
            ))}
          </div>

          <div className="relative z-10 flex items-center justify-between border-t border-[#27272A] pt-4 text-xs text-zinc-400">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-[#10B981]" />
              Private &amp; Secure Account
            </span>
            <span>Developed by Sudarshan</span>
          </div>
        </div>

        {/* Right Signup Form */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="flex flex-col justify-center rounded-2xl border border-[#27272A] bg-[#18181B]/95 p-7 shadow-2xl sm:p-10"
        >
          <div>
            <div className="inline-flex items-center gap-2 rounded-md border border-[#27272A] bg-[#09090B] px-2.5 py-1 text-[11px] font-mono text-zinc-400">
              <Sparkles className="h-3 w-3 text-[#10B981]" />
              Create Candidate Account
            </div>
            <h1 className="mt-4 text-2xl font-bold tracking-tight text-white">
              Get started with PrepForge AI
            </h1>
            <p className="mt-1.5 text-xs text-zinc-400">
              Set up your profile in seconds—your progress saves automatically.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-3.5">
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-300">
                Full Name
              </label>
              <div className="relative">
                <UserIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                <input
                  type="text"
                  required
                  minLength={2}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Sudarshan Verma"
                  className="h-10 w-full rounded-lg border border-zinc-700 bg-[#09090B] pl-10 pr-3 text-sm text-zinc-100 placeholder:text-zinc-500 transition-colors focus:border-[#10B981] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-300">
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
                  className="h-10 w-full rounded-lg border border-zinc-700 bg-[#09090B] pl-10 pr-3 text-sm text-zinc-100 placeholder:text-zinc-500 transition-colors focus:border-[#10B981] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-300">
                Target Role
              </label>
              <div className="relative">
                <Briefcase className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                <input
                  type="text"
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  placeholder="Software Engineer (SDE-1)"
                  className="h-10 w-full rounded-lg border border-zinc-700 bg-[#09090B] pl-10 pr-3 text-sm text-zinc-100 placeholder:text-zinc-500 transition-colors focus:border-[#10B981] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-300">
                Password (min 8 characters)
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create a strong password"
                  className="h-10 w-full rounded-lg border border-zinc-700 bg-[#09090B] pl-10 pr-10 text-sm text-zinc-100 placeholder:text-zinc-500 transition-colors focus:border-[#10B981] focus:outline-none"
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
                className="rounded-lg border border-[#F43F5E]/40 bg-[#F43F5E]/10 px-3.5 py-2 text-xs text-[#F43F5E]"
              >
                {error}
              </motion.div>
            )}

            <Button
              type="submit"
              variant="emerald"
              size="lg"
              className="mt-1 w-full"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Creating account...
                </>
              ) : (
                <>
                  <UserPlus className="h-4 w-4" />
                  Create Free Account
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </Button>
          </form>

          <div className="mt-5 border-t border-[#27272A] pt-4 text-center text-xs text-zinc-400">
            Already registered?{" "}
            <Link
              href="/login"
              className="font-semibold text-[#10B981] hover:underline"
            >
              Sign in &rarr;
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
