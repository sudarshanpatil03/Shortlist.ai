"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Terminal,
  FileSearch,
  Mic,
  BrainCircuit,
  Code2,
  Zap,
  LogOut,
  LogIn,
  UserPlus,
  User as UserIcon,
} from "lucide-react";
import { useAppContext } from "@/components/providers/app-context";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/ats", label: "ATS & Roast", icon: FileSearch },
  { href: "/interview", label: "Mock Interview", icon: Mic },
  { href: "/mcq", label: "MCQ Arena", icon: BrainCircuit },
  { href: "/coding", label: "Coding Sandbox", icon: Code2 },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, mcqStreak, solvedSlugs, logout } = useAppContext();

  const handleLogout = async () => {
    await logout();
    router.push("/login");
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#27272A] bg-[#09090B]/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-emerald-500/40 bg-emerald-500/15 text-[#10B981] transition-transform group-hover:scale-105">
              <Terminal className="h-5 w-5" />
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-bold tracking-tight text-zinc-100">
                Shortlist.ai
              </span>
              <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-400">
                Interview &amp; ATS Suite
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {NAV_LINKS.map((item) => {
              const Icon = item.icon;
              const active = pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors",
                    active
                      ? "bg-[#18181B] text-zinc-100 border border-[#27272A]"
                      : "text-zinc-400 hover:text-zinc-100 hover:bg-[#18181B]/60"
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2.5">
          {user ? (
            <>
              <div className="hidden lg:flex items-center gap-2 rounded-lg border border-[#27272A] bg-[#18181B] px-3 py-1.5 text-xs">
                <span className="flex items-center gap-1 font-mono text-[#10B981]">
                  <Zap className="h-3.5 w-3.5" />
                  {user.xpPoints} XP
                </span>
                <span className="text-zinc-600">|</span>
                <span className="text-zinc-300">
                  {mcqStreak} streak • {solvedSlugs.length} solved
                </span>
              </div>

              <Badge variant="neutral" className="hidden sm:inline-flex h-8 px-2.5 text-xs">
                <UserIcon className="h-3.5 w-3.5 text-[#10B981]" />
                {user.name}
              </Badge>

              <Button variant="secondary" size="sm" onClick={handleLogout}>
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </Button>
            </>
          ) : (
            <>
              <Link href="/login">
                <Button variant="secondary" size="sm">
                  <LogIn className="h-3.5 w-3.5" />
                  Sign In
                </Button>
              </Link>
              <Link href="/register">
                <Button variant="emerald" size="sm">
                  <UserPlus className="h-3.5 w-3.5" />
                  Get Started
                </Button>
              </Link>
            </>
          )}
        </div>
      </div>

      {/* Mobile Nav */}
      <div className="flex md:hidden border-t border-[#27272A] px-2 py-1.5 gap-1 overflow-x-auto">
        {NAV_LINKS.map((item) => {
          const Icon = item.icon;
          const active = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex shrink-0 items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium",
                active
                  ? "bg-[#18181B] text-white border border-[#27272A]"
                  : "text-zinc-400"
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              {item.label}
            </Link>
          );
        })}
      </div>
    </header>
  );
}
