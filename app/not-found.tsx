import Link from "next/link";
import { Terminal, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-[calc(100vh-12rem)] items-center justify-center px-4">
      <div className="max-w-md rounded-2xl border border-[#27272A] bg-[#18181B] p-8 text-center shadow-xl">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/15 text-[#10B981]">
          <Terminal className="h-6 w-6" />
        </div>
        <p className="mt-4 font-mono text-xs uppercase tracking-widest text-zinc-500">
          404 • Route Not Found
        </p>
        <h1 className="mt-2 text-2xl font-bold text-white">
          Page not found
        </h1>
        <p className="mt-2 text-xs leading-relaxed text-zinc-400">
          The page you requested does not exist in Shortlist.ai.
        </p>
        <div className="mt-6 flex justify-center">
          <Link href="/">
            <Button variant="emerald" size="sm">
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Home
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
