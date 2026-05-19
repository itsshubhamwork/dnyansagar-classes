import Link from "next/link";
import { ReactNode } from "react";

type AuthLayoutProps = {
  children: ReactNode;
  eyebrow: string;
  title: string;
  description: string;
  footerText: string;
  footerHref: string;
  footerLabel: string;
};

export function AuthLayout({
  children,
  eyebrow,
  title,
  description,
  footerText,
  footerHref,
  footerLabel,
}: AuthLayoutProps) {
  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <div className="mx-auto grid min-h-screen max-w-7xl lg:grid-cols-[0.95fr_1.05fr]">
        <section className="hidden flex-col justify-between bg-[linear-gradient(135deg,#1e1b4b_0%,#312e81_45%,#f97316_100%)] p-10 lg:flex">
          <Link href="/" className="flex items-center gap-3">
            <span className="grid size-12 place-items-center rounded-2xl bg-white text-lg font-black text-indigo-700 shadow-xl">
              DS
            </span>
            <span>
              <span className="block text-xl font-black leading-5">
                Dnyansagar
              </span>
              <span className="block text-xs font-bold uppercase tracking-[0.2em] text-orange-100">
                Classes
              </span>
            </span>
          </Link>

          <div>
            <p className="text-sm font-black uppercase tracking-[0.24em] text-orange-200">
              {eyebrow}
            </p>
            <h1 className="mt-5 max-w-xl text-5xl font-black leading-tight">
              {title}
            </h1>
            <p className="mt-5 max-w-lg text-lg leading-8 text-indigo-50">
              {description}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-4">
            {[
              ["Live", "Classes"],
              ["Mock", "Tests"],
              ["Doubt", "Support"],
            ].map(([value, label]) => (
              <div key={label} className="rounded-2xl bg-white/12 p-4">
                <p className="text-2xl font-black">{value}</p>
                <p className="text-sm font-bold text-indigo-100">{label}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="flex min-h-screen items-center justify-center px-4 py-8 sm:px-6 lg:px-10">
          <div className="w-full max-w-md">
            <Link href="/" className="mb-8 flex items-center gap-3 lg:hidden">
              <span className="grid size-11 place-items-center rounded-2xl bg-orange-500 text-base font-black text-white">
                DS
              </span>
              <span>
                <span className="block text-lg font-black leading-5">
                  Dnyansagar
                </span>
                <span className="block text-xs font-bold uppercase tracking-[0.18em] text-orange-300">
                  Classes
                </span>
              </span>
            </Link>

            <div className="rounded-[1.6rem] border border-white/10 bg-white p-6 text-slate-950 shadow-2xl shadow-black/30 sm:p-8">
              {children}
            </div>

            <p className="mt-6 text-center text-sm font-semibold text-slate-300">
              {footerText}{" "}
              <Link href={footerHref} className="font-black text-orange-300">
                {footerLabel}
              </Link>
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
