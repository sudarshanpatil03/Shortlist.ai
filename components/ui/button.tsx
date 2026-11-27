import * as React from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?:
    | "primary"
    | "secondary"
    | "outline"
    | "ghost"
    | "emerald"
    | "amber"
    | "crimson";
  size?: "sm" | "md" | "lg";
}

const variantClasses: Record<NonNullable<ButtonProps["variant"]>, string> = {
  primary:
    "bg-zinc-100 text-zinc-950 hover:bg-white border border-zinc-200 shadow-sm",
  secondary:
    "bg-zinc-800 text-zinc-100 hover:bg-zinc-700 border border-zinc-600/80 shadow-sm",
  outline:
    "bg-zinc-900/90 text-zinc-100 hover:bg-zinc-800 border border-zinc-600 shadow-sm",
  ghost:
    "bg-zinc-800/45 text-zinc-200 hover:bg-zinc-800 hover:text-white border border-zinc-700/60",
  emerald:
    "bg-[#10B981] text-zinc-950 font-semibold hover:bg-[#0ea572] border border-emerald-400/50 shadow-sm shadow-emerald-500/20",
  amber:
    "bg-[#F59E0B] text-zinc-950 font-semibold hover:bg-[#d98a07] border border-amber-400/50 shadow-sm shadow-amber-500/20",
  crimson:
    "bg-[#F43F5E] text-white font-semibold hover:bg-[#e11d48] border border-rose-400/40 shadow-sm shadow-rose-500/20",
};

const sizeClasses: Record<NonNullable<ButtonProps["size"]>, string> = {
  sm: "h-8 px-3 text-xs rounded-md",
  md: "h-10 px-4 text-sm rounded-lg",
  lg: "h-11 px-6 text-sm rounded-lg",
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap font-medium transition-all duration-150 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/70 disabled:pointer-events-none disabled:opacity-45",
          variantClasses[variant],
          sizeClasses[size],
          className
        )}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";
