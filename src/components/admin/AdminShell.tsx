"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ReactNode, useState } from "react";
import { Bell, Home, LogOut, Menu, X } from "lucide-react";
import { ThemeSwitcher } from "@/components/ThemeSwitcher";
import { useAuth } from "@/context/AuthContext";

const navItems = [
  { label: "Dashboard", href: "/admin/dashboard", icon: "D" },
  { label: "Batches", href: "/admin/batches", icon: "B" },
  { label: "Create Batch", href: "/admin/create-batch", icon: "+" },
  { label: "Students", href: "/admin/students", icon: "S" },
  { label: "Payments", href: "/admin/payments", icon: "P" },
  { label: "Inquiries", href: "/admin/inquiries", icon: "I" },
  { label: "Announcements", href: "/admin/announcements", icon: "A" },
  { label: "Settings", href: "/admin/settings", icon: "G" },
];

function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const { user, logOut } = useAuth();

  return (
    <aside className="flex h-full flex-col border-r border-white/10 bg-[#0b1020]/95 px-4 py-5 text-white shadow-2xl shadow-black/40 backdrop-blur-2xl">
      <Link href="/admin/dashboard" onClick={onNavigate} className="flex items-center gap-3 px-2">
        <span className="grid size-11 place-items-center rounded-2xl bg-gradient-to-br from-cyan-400 to-violet-500 text-sm font-black text-white shadow-lg shadow-cyan-500/20">
          DS
        </span>
        <span>
          <span className="block text-lg font-bold leading-5 text-white">Dnyansagar</span>
          <span className="block text-xs font-bold uppercase tracking-[0.2em] text-cyan-300">
            Admin OS
          </span>
        </span>
      </Link>

      <nav className="mt-8 space-y-1.5">
        {navItems.map((item) => {
          const active = pathname === item.href || (item.href !== "/admin/dashboard" && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={`group flex items-center gap-3 rounded-2xl px-3 py-3 text-sm font-bold transition ${
                active
                  ? "bg-white text-slate-950 shadow-lg shadow-cyan-500/10"
                  : "text-zinc-400 hover:bg-white/[0.08] hover:text-white"
              }`}
            >
              <span
                className={`grid size-8 place-items-center rounded-xl text-xs ${
                  active ? "bg-slate-950 text-cyan-200" : "bg-white/[0.08] text-zinc-400 group-hover:text-cyan-200"
                }`}
              >
                {item.icon}
              </span>
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto rounded-2xl border border-white/10 bg-white/[0.055] p-4 shadow-sm">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-zinc-500">Signed in</p>
        <p className="mt-2 break-all text-sm font-bold text-zinc-200">{user?.email}</p>
        <button
          type="button"
          onClick={logOut}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-white/[0.08] px-4 py-3 text-sm font-bold text-white transition hover:bg-rose-500/20 hover:text-rose-100"
        >
          <LogOut className="size-4" />
          Logout
        </button>
      </div>
    </aside>
  );
}

export function AdminShell({ children, title }: { children: ReactNode; title?: string }) {
  const [open, setOpen] = useState(false);

  return (
    <main className="premium-shell text-white">
      <div className="fixed inset-y-0 left-0 z-40 hidden w-72 lg:block">
        <Sidebar />
      </div>

      {open ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close admin menu"
            className="absolute inset-0 bg-slate-950/35 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          />
          <div className="absolute inset-y-0 left-0 w-80 max-w-[86vw]">
            <Sidebar onNavigate={() => setOpen(false)} />
            <button type="button" onClick={() => setOpen(false)} className="absolute right-3 top-3 grid size-10 place-items-center rounded-2xl border border-white/10 bg-white/[0.08] text-white">
              <X className="size-5" />
            </button>
          </div>
        </div>
      ) : null}

      <section className="min-h-screen lg:pl-72">
        <header className="sticky top-0 z-30 border-b border-white/10 bg-[#070b14]/78 px-4 py-4 backdrop-blur-2xl sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                aria-label="Open admin menu"
                onClick={() => setOpen(true)}
                className="grid size-11 place-items-center rounded-2xl border border-white/10 bg-white/[0.07] text-white shadow-sm lg:hidden"
              >
                <Menu className="size-5" />
              </button>
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-cyan-300">Admin panel</p>
                <h1 className="text-xl font-bold text-white sm:text-2xl">{title ?? "Command Center"}</h1>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <ThemeSwitcher compact />
              <button type="button" className="grid size-11 place-items-center rounded-2xl border border-white/10 bg-white/[0.07] text-zinc-300">
                <Bell className="size-5" />
              </button>
              <Link
                href="/"
                className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.07] px-4 py-2 text-sm font-bold text-zinc-200 shadow-sm transition hover:bg-white/[0.11] hover:text-white"
              >
                <Home className="size-4" />
                <span className="hidden sm:inline">Website</span>
              </Link>
            </div>
          </div>
        </header>
        {children}
      </section>
    </main>
  );
}
