"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ReactNode } from "react";
import { useAuth } from "@/context/AuthContext";

const links = [
  { label: "Analytics", href: "/admin" },
  { label: "Batches", href: "/admin/batches" },
  { label: "Create Batch", href: "/admin/create-batch" },
  { label: "Student View", href: "/dashboard" },
];

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { user, logOut } = useAuth();

  return (
    <main className="min-h-screen bg-slate-100 text-slate-950">
      <div className="lg:flex">
        <aside className="bg-slate-950 text-white lg:fixed lg:inset-y-0 lg:w-72">
          <div className="flex items-center justify-between px-5 py-5 lg:block">
            <Link href="/" className="flex items-center gap-3">
              <span className="grid size-11 place-items-center rounded-2xl bg-emerald-500 font-black text-slate-950">
                DS
              </span>
              <span>
                <span className="block text-lg font-black leading-5">Dnyansagar</span>
                <span className="block text-xs font-bold uppercase tracking-[0.18em] text-emerald-300">
                  Admin
                </span>
              </span>
            </Link>
          </div>
          <nav className="space-y-2 px-4">
            {links.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`block rounded-2xl px-4 py-3 text-sm font-black transition ${
                  pathname === item.href
                    ? "bg-white text-slate-950"
                    : "text-slate-300 hover:bg-white/10 hover:text-white"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="m-4 rounded-2xl bg-white/10 p-4">
            <p className="text-xs font-black uppercase tracking-[0.16em] text-emerald-300">
              Signed in
            </p>
            <p className="mt-2 break-all text-sm font-bold">{user?.email}</p>
            <button
              type="button"
              onClick={logOut}
              className="mt-4 w-full rounded-xl bg-emerald-500 px-4 py-3 text-sm font-black text-slate-950"
            >
              Logout
            </button>
          </div>
        </aside>
        <section className="w-full lg:ml-72">{children}</section>
      </div>
    </main>
  );
}
