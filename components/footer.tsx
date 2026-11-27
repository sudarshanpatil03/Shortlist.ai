import React from "react";
import Link from "next/link";
import { Terminal, Code2 } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-[#27272A] bg-[#09090B]/95">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="grid gap-8 md:grid-cols-12">
          <div className="md:col-span-5 space-y-3">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-500/40 bg-emerald-500/15 text-[#10B981]">
                <Terminal className="h-4 w-4" />
              </div>
              <span className="text-sm font-bold tracking-tight text-white">
                PrepForge AI
              </span>
            </Link>
          </div>

          <div className="md:col-span-3 space-y-2.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
              Modules
            </p>
            <ul className="space-y-2 text-xs text-zinc-400">
              <li>
                <Link href="/ats" className="hover:text-[#10B981] transition-colors">
                  ATS Matcher &amp; Resume Roast
                </Link>
              </li>
              <li>
                <Link href="/interview" className="hover:text-[#10B981] transition-colors">
                  Live Video &amp; Voice Interview
                </Link>
              </li>
              <li>
                <Link href="/mcq" className="hover:text-[#10B981] transition-colors">
                  Multi-Language MCQ Arena
                </Link>
              </li>
              <li>
                <Link href="/coding" className="hover:text-[#10B981] transition-colors">
                  Live Coding Sandbox
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-2.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
              Account &amp; Platform
            </p>
            <ul className="space-y-2 text-xs text-zinc-400">
              <li>
                <Link href="/login" className="hover:text-white transition-colors">
                  Sign In
                </Link>
              </li>
              <li>
                <Link href="/register" className="hover:text-white transition-colors">
                  Create Free Account
                </Link>
              </li>
            </ul>
            <div className="pt-2 text-xs text-zinc-400">
              <p className="inline-flex items-center gap-1.5 font-medium text-zinc-200">
                <Code2 className="h-3.5 w-3.5 text-[#10B981]" />
                Developed by{" "}
                <span className="font-semibold text-white">Sudarshan</span>
              </p>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-3 border-t border-[#27272A] pt-6 text-xs text-zinc-500 sm:flex-row">
          <p>
            &copy; {new Date().getFullYear()} PrepForge AI &mdash; Sudarshan. All
            rights reserved.
          </p>
          <p className="text-zinc-400">
            Developed by <span className="font-medium text-zinc-200">Sudarshan</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
