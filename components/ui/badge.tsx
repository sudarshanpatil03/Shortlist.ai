import * as React from "react";
import { cn } from "@/lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "neutral" | "emerald" | "amber" | "crimson";
}

const badgeStyles: Record<NonNullable<BadgeProps["variant"]>, string> = {
  neutral: "bg-zinc-800/90 text-zinc-300 border-[#27272A]",
  emerald: "bg-[#10B981]/15 text-[#10B981] border-[#10B981]/30",
  amber: "bg-[#F59E0B]/15 text-[#F59E0B] border-[#F59E0B]/30",
  crimson: "bg-[#F43F5E]/15 text-[#F43F5E] border-[#F43F5E]/30",
};

export function Badge({
  className,
  variant = "neutral",
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-md border px-2.5 py-0.5 text-xs font-medium",
        badgeStyles[variant],
        className
      )}
      {...props}
    />
  );
}
