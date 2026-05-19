"use client";

import { memo, useState } from "react";
import { Check, Palette } from "lucide-react";
import { AppTheme, useTheme } from "@/context/ThemeContext";

const labels: Record<AppTheme, string> = {
  dark: "Dark",
  blue: "Blue",
  white: "White",
};

const swatches: Record<AppTheme, string> = {
  dark: "from-zinc-950 to-violet-600",
  blue: "from-sky-400 to-blue-700",
  white: "from-white to-blue-500",
};

function ThemeSwitcherComponent({ compact = false }: { compact?: boolean }) {
  const { theme, themes, setTheme } = useTheme();
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className={`inline-flex items-center justify-center gap-2 rounded-2xl border border-[var(--line)] bg-[var(--panel)] text-sm font-bold text-[var(--foreground)] transition hover:bg-[var(--panel-strong)] ${compact ? "size-11 p-0" : "px-4 py-3"}`}
        aria-label="Change theme"
      >
        <Palette className="size-4" />
        {compact ? null : <span>{labels[theme]}</span>}
      </button>
      {open ? (
        <div className="absolute right-0 z-[90] mt-3 w-56 rounded-2xl border border-[var(--line)] bg-[var(--background)] p-2 shadow-2xl shadow-black/40 backdrop-blur-2xl">
          {themes.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => {
                setTheme(item);
                setOpen(false);
              }}
              className="flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-bold text-[var(--foreground)] transition hover:bg-[var(--panel-strong)]"
            >
              <span className="flex items-center gap-3">
                <span className={`size-6 rounded-full bg-gradient-to-br ${swatches[item]}`} />
                {labels[item]}
              </span>
              {theme === item ? <Check className="size-4 text-cyan-200" /> : null}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export const ThemeSwitcher = memo(ThemeSwitcherComponent);
