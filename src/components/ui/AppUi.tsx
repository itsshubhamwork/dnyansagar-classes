"use client";

import { ComponentProps, ReactNode, memo } from "react";
import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";

type Tone = "primary" | "secondary" | "ghost" | "danger";

const buttonTone: Record<Tone, string> = {
  primary:
    "border-transparent theme-gradient text-white shadow-lg shadow-cyan-500/20 hover:shadow-cyan-400/30",
  secondary:
    "border-white/10 bg-white/[0.08] text-white shadow-lg shadow-black/10 hover:border-cyan-300/40 hover:bg-white/[0.12]",
  ghost: "border-transparent bg-transparent text-zinc-300 hover:bg-white/[0.08] hover:text-white",
  danger: "border-rose-400/30 bg-rose-500/15 text-rose-100 hover:bg-rose-500/25",
};

export function Button({
  children,
  tone = "primary",
  loading = false,
  className = "",
  disabled,
  ...props
}: ComponentProps<"button"> & { tone?: Tone; loading?: boolean }) {
  return (
    <button
      {...props}
      disabled={disabled || loading}
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-2xl border px-5 py-3 text-sm font-bold transition duration-200 hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-55 ${buttonTone[tone]} ${className}`}
    >
      {loading ? <Loader2 className="size-4 animate-spin" /> : null}
      {children}
    </button>
  );
}

export function Card({
  children,
  className = "",
  as = "section",
}: {
  children: ReactNode;
  className?: string;
  as?: "section" | "article" | "div" | "aside";
}) {
  const Element = as;
  return (
    <Element className={`premium-card rounded-2xl ${className}`}>
      {children}
    </Element>
  );
}

export function Badge({ children, tone = "cyan" }: { children: ReactNode; tone?: "cyan" | "violet" | "emerald" | "amber" | "rose" | "zinc" }) {
  const tones = {
    cyan: "border-cyan-300/25 bg-cyan-400/10 text-cyan-100",
    violet: "border-violet-300/25 bg-violet-400/10 text-violet-100",
    emerald: "border-emerald-300/25 bg-emerald-400/10 text-emerald-100",
    amber: "border-amber-300/25 bg-amber-400/10 text-amber-100",
    rose: "border-rose-300/25 bg-rose-400/10 text-rose-100",
    zinc: "border-white/10 bg-white/[0.08] text-zinc-200",
  };
  return <span className={`inline-flex rounded-full border px-3 py-1 text-xs font-bold uppercase tracking-wide ${tones[tone]}`}>{children}</span>;
}

export function FieldShell({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="text-xs font-bold uppercase tracking-[0.14em] text-zinc-400">{label}</span>
      <div className="mt-2">{children}</div>
      {error ? <p className="mt-2 text-xs font-semibold text-rose-300">{error}</p> : null}
    </label>
  );
}

export const inputClass =
  "w-full rounded-2xl border border-white/10 bg-white/[0.07] px-4 py-3 text-sm font-semibold text-white outline-none transition placeholder:text-zinc-500 focus:border-cyan-300/70 focus:ring-4 focus:ring-cyan-300/10 disabled:cursor-not-allowed disabled:opacity-50";

export function EmptyState({
  icon,
  title,
  description,
  action,
  className = "",
}: {
  icon?: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <Card className={`p-8 text-center ${className}`}>
      <div className="mx-auto grid size-14 place-items-center rounded-2xl border border-white/10 bg-white/[0.08] text-cyan-200">
        {icon ?? <span className="text-lg font-black">DS</span>}
      </div>
      <h3 className="mt-5 text-xl font-bold text-white">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-zinc-400">{description}</p>
      {action ? <div className="mt-6">{action}</div> : null}
    </Card>
  );
}

export const SkeletonBlock = memo(function SkeletonBlock({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded-2xl bg-white/[0.08] ${className}`} />;
});

export function FadeIn({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.28 }} className={className}>
      {children}
    </motion.div>
  );
}
