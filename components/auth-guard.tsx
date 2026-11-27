"use client";

import React, { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { Loader2, Lock } from "lucide-react";
import { useAppContext } from "@/components/providers/app-context";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { user, authLoading } = useAppContext();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace(`/login?next=${encodeURIComponent(pathname || "/ats")}`);
    }
  }, [authLoading, user, router, pathname]);

  if (authLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex items-center gap-2.5 text-sm text-zinc-400">
          <Loader2 className="h-5 w-5 animate-spin text-[#10B981]" />
          Verifying session...
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4">
        <Card className="w-full max-w-md">
          <CardContent className="p-6 text-center space-y-4">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl border border-[#27272A] bg-[#09090B] text-[#10B981]">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white">
                Sign in required
              </h2>
              <p className="mt-1 text-xs text-zinc-400">
                Sign in or create a free Shortlist.ai account to access your
                saved scans, interviews, and coding submissions.
              </p>
            </div>
            <div className="flex justify-center gap-2">
              <Link href={`/login?next=${encodeURIComponent(pathname || "/ats")}`}>
                <Button variant="emerald" size="sm">
                  Sign In
                </Button>
              </Link>
              <Link href="/register">
                <Button variant="secondary" size="sm">
                  Create Account
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return <>{children}</>;
}
