"use client";

import { ReactNode } from "react";
import { Search, X } from "lucide-react";
import { motion } from "framer-motion";

export function AdminCard({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`rounded-2xl border border-white/10 bg-white/[0.055] p-5 text-white shadow-xl shadow-black/20 backdrop-blur-2xl ${className}`}>
      {children}
    </section>
  );
}

export function AdminModal({
  title,
  open,
  onClose,
  children,
  footer,
}: {
  title: string;
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[80] grid place-items-center bg-black/70 px-3 py-4 backdrop-blur-xl sm:px-4 sm:py-6">
      <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0b1020] text-white shadow-2xl shadow-black/50"
      >
        <div className="flex shrink-0 items-center justify-between border-b border-white/10 px-5 py-4">
          <h2 className="text-lg font-bold">{title}</h2>
          <button type="button" onClick={onClose} className="grid size-10 place-items-center rounded-2xl bg-white/10 text-white hover:bg-white/15">
            <X className="size-5" />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto p-5">{children}</div>
        {footer ? <div className="shrink-0 border-t border-white/10 bg-white/[0.035] p-4 sm:p-5">{footer}</div> : null}
      </motion.div>
    </div>
  );
}

export function AdminTabs<T extends string>({
  tabs,
  active,
  onChange,
}: {
  tabs: Array<{ id: T; label: string; icon?: ReactNode }>;
  active: T;
  onChange: (tab: T) => void;
}) {
  return (
    <div className="overflow-x-auto rounded-3xl border border-white/10 bg-white/[0.06] p-1.5 backdrop-blur-2xl">
      <div className="flex min-w-max gap-1">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChange(tab.id)}
            className={`flex items-center gap-2 rounded-2xl px-4 py-3 text-sm font-bold transition ${
              active === tab.id ? "bg-white text-slate-950 shadow-lg shadow-cyan-500/10" : "text-zinc-300 hover:bg-white/10 hover:text-white"
            }`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export function AdminStatCard({
  label,
  value,
  helper,
  icon,
}: {
  label: string;
  value: string;
  helper?: string;
  icon?: ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.055] p-5 text-white shadow-xl shadow-black/20 backdrop-blur-2xl">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-zinc-500">{label}</p>
          <p className="mt-3 text-3xl font-bold">{value}</p>
          {helper ? <p className="mt-2 text-xs font-medium text-zinc-400">{helper}</p> : null}
        </div>
        {icon ? <div className="grid size-11 place-items-center rounded-2xl bg-cyan-400/15 text-cyan-200">{icon}</div> : null}
      </div>
    </div>
  );
}

export function AdminSearchBar({
  value,
  onChange,
  placeholder = "Search",
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.07] px-4 py-3 text-white transition focus-within:border-cyan-300/60 focus-within:ring-4 focus-within:ring-cyan-300/10">
      <Search className="size-4 text-slate-400" />
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="w-full bg-transparent text-sm font-bold outline-none placeholder:text-slate-500"
      />
    </div>
  );
}

export function AdminEmptyState({ title, description, action }: { title: string; description: string; action?: ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-white/15 bg-white/[0.04] p-8 text-center text-white">
      <p className="text-lg font-bold">{title}</p>
      <p className="mx-auto mt-2 max-w-md text-sm font-medium leading-6 text-zinc-400">{description}</p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}

export function AdminTable({ children }: { children: ReactNode }) {
  return <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.045] backdrop-blur-2xl">{children}</div>;
}

export function StatCard({
  label,
  value,
  accent = "cyan",
}: {
  label: string;
  value: string;
  accent?: "cyan" | "rose" | "amber" | "emerald";
}) {
  const accents = {
    cyan: "from-cyan-500 to-blue-600",
    rose: "from-rose-500 to-pink-600",
    amber: "from-amber-400 to-orange-600",
    emerald: "from-emerald-500 to-teal-600",
  };

  return (
    <AdminCard>
      <div className={`h-1.5 w-16 rounded-full bg-gradient-to-r ${accents[accent]}`} />
      <p className="mt-5 text-xs font-bold uppercase tracking-[0.18em] text-zinc-500">{label}</p>
      <p className="mt-2 text-3xl font-bold text-white">{value}</p>
    </AdminCard>
  );
}

export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: rows }).map((_, index) => (
        <div key={index} className="h-16 animate-pulse rounded-2xl bg-white/[0.08]" />
      ))}
    </div>
  );
}

export function Field({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="text-xs font-bold uppercase tracking-[0.16em] text-zinc-400">{label}</span>
      <div className="mt-2">{children}</div>
    </label>
  );
}

export const inputClass =
  "w-full rounded-2xl border border-white/10 bg-white/[0.07] px-4 py-3 text-sm font-semibold text-white outline-none transition placeholder:text-zinc-500 focus:border-cyan-300/70 focus:ring-4 focus:ring-cyan-300/10 disabled:cursor-not-allowed disabled:opacity-50";

export const buttonClass =
  "inline-flex min-h-11 items-center justify-center rounded-2xl bg-gradient-to-r from-cyan-400 to-violet-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-cyan-500/20 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50";
