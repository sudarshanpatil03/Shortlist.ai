import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatMs(ms: number): string {
  if (ms < 1000) return `${Math.round(ms)} ms`;
  return `${(ms / 1000).toFixed(2)} s`;
}

export function countFillerWords(text: string): {
  total: number;
  breakdown: Record<string, number>;
} {
  const fillers = [
    "um",
    "uh",
    "like",
    "basically",
    "actually",
    "literally",
    "you know",
    "sort of",
    "kind of",
  ];
  const normalized = text.toLowerCase();
  const breakdown: Record<string, number> = {};
  let total = 0;

  for (const filler of fillers) {
    const escaped = filler.replace(/\s+/g, "\\s+");
    const regex = new RegExp(`\\b${escaped}\\b`, "gi");
    const matches = normalized.match(regex);
    if (matches && matches.length > 0) {
      breakdown[filler] = matches.length;
      total += matches.length;
    }
  }

  return { total, breakdown };
}
