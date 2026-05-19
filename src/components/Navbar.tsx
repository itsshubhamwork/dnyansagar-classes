"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { memo, useState } from "react";
import { ChevronDown, LogOut, Menu, UserRound, X } from "lucide-react";
import { ThemeSwitcher } from "@/components/ThemeSwitcher";
import { useAuth } from "@/context/AuthContext";

const defaultNavItems = [
  { label: "Batches", href: "/batches" },
  { label: "Results", href: "/#results" },
  { label: "Download App", href: "/download-app" },
  { label: "Contact", href: "/contact" },
];

type NavItem = { label: string; href: string };

function NavbarComponent({ navItems = defaultNavItems }: { navItems?: NavItem[] }) {
  const router = useRouter();
  const { user, loading, logOut } = useAuth();
  const [loggingOut, setLoggingOut] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  async function handleLogout() {
    setLoggingOut(true);
    await logOut();
    router.push("/");
    setLoggingOut(false);
    setMenuOpen(false);
  }

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--line)] bg-[color-mix(in_srgb,var(--background)_84%,transparent)] text-[var(--foreground)] backdrop-blur-2xl">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-3" aria-label="Dnyansagar Classes home">
          <span className="grid size-11 place-items-center rounded-2xl theme-gradient text-lg font-black text-white shadow-lg shadow-cyan-500/20">
            DS
          </span>
          <span>
            <span className="block text-lg font-black leading-5 text-[var(--foreground)]">
              Dnyansagar
            </span>
            <span className="block text-xs font-bold uppercase tracking-[0.18em] theme-text">
              Classes
            </span>
          </span>
        </Link>

        <div className="hidden items-center gap-8 lg:flex">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-full px-3 py-2 text-sm font-semibold text-[var(--muted)] transition hover:bg-[var(--panel-strong)] hover:text-[var(--foreground)]"
            >
              {item.label}
            </Link>
          ))}
        </div>

        <div className="hidden items-center gap-3 lg:flex">
          <div className="rounded-2xl border border-[var(--line)] bg-[var(--panel)] p-1">
            <ThemeSwitcher />
          </div>
          {loading ? (
            <span className="rounded-2xl border border-[var(--line)] bg-[var(--panel)] px-5 py-3 text-sm font-bold text-[var(--muted)]">
              Checking session
            </span>
          ) : user ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setProfileOpen((value) => !value)}
                className="flex items-center gap-3 rounded-2xl border border-[var(--line)] bg-[var(--panel)] px-3 py-2 text-sm font-bold text-[var(--foreground)] transition hover:bg-[var(--panel-strong)]"
              >
                <span className="grid size-9 place-items-center rounded-xl theme-gradient text-white">
                  <UserRound className="size-4" />
                </span>
                <span className="max-w-36 truncate">{user.email ?? "Profile"}</span>
                <ChevronDown className="size-4 text-zinc-400" />
              </button>
              {profileOpen ? (
                <div className="absolute right-0 mt-3 w-64 rounded-2xl border border-white/10 bg-[#0b1020] p-2 text-white shadow-2xl shadow-black/40">
                  <Link href="/dashboard" onClick={() => setProfileOpen(false)} className="block rounded-xl px-4 py-3 text-sm font-bold text-zinc-200 hover:bg-white/[0.08]">
                    Dashboard
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    disabled={loggingOut}
                    className="flex w-full items-center gap-2 rounded-xl px-4 py-3 text-left text-sm font-bold text-rose-100 hover:bg-rose-500/10 disabled:opacity-50"
                  >
                    <LogOut className="size-4" />
                    {loggingOut ? "Logging out..." : "Logout"}
                  </button>
                </div>
              ) : null}
            </div>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-2xl border border-[var(--line)] px-5 py-3 text-sm font-bold text-[var(--foreground)] transition hover:bg-[var(--panel-strong)]"
              >
                Login
              </Link>
              <Link
                href="/signup"
                className="rounded-2xl theme-gradient px-5 py-3 text-sm font-bold text-white shadow-lg shadow-cyan-500/20 transition hover:-translate-y-0.5"
              >
                Sign Up
              </Link>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <ThemeSwitcher compact />
          <button
            type="button"
            onClick={() => setMenuOpen((value) => !value)}
            className="grid size-11 place-items-center rounded-2xl border border-[var(--line)] bg-[var(--panel)] text-[var(--foreground)] shadow-sm"
          >
            <span className="sr-only">Open menu</span>
            {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
          {menuOpen ? (
            <div className="absolute left-3 right-3 top-[68px] rounded-2xl border border-[var(--line)] bg-[var(--background)] p-3 shadow-2xl shadow-black/40">
            <div className="mb-3 rounded-xl border border-[var(--line)] bg-[var(--panel)] p-2">
              <ThemeSwitcher />
            </div>
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="block rounded-xl px-4 py-3 text-sm font-bold text-[var(--foreground)] hover:bg-[var(--panel-strong)]"
              >
                {item.label}
              </Link>
            ))}
            {user ? (
              <>
                <Link
                  href="/dashboard"
                  onClick={() => setMenuOpen(false)}
                  className="mt-2 block rounded-xl bg-white px-4 py-3 text-center text-sm font-bold text-slate-950"
                >
                  Dashboard
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="mt-2 block w-full rounded-xl bg-rose-500/20 px-4 py-3 text-center text-sm font-bold text-rose-100"
                >
                  Logout
                </button>
              </>
            ) : (
              <Link
                href="/signup"
                onClick={() => setMenuOpen(false)}
                className="mt-2 block rounded-xl theme-gradient px-4 py-3 text-center text-sm font-bold text-white"
              >
                Sign Up
              </Link>
            )}
          </div>
          ) : null}
        </div>
      </nav>
    </header>
  );
}

export const Navbar = memo(NavbarComponent);
