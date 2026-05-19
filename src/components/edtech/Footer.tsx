import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#070b14]/90 px-4 py-12 text-white sm:px-6 lg:px-8">
      <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-[1.2fr_0.8fr_0.8fr]">
        <div>
          <Link href="/" className="flex items-center gap-3">
            <span className="grid size-12 place-items-center rounded-2xl bg-gradient-to-br from-cyan-400 to-violet-500 text-lg font-black text-white">
              DS
            </span>
            <span>
              <span className="block text-xl font-black leading-5">Dnyansagar</span>
              <span className="block text-xs font-bold uppercase tracking-[0.2em] text-cyan-300">
                Classes
              </span>
            </span>
          </Link>
          <p className="mt-5 max-w-md text-sm font-semibold leading-6 text-slate-300">
            Premium coaching platform for IIT JEE, NEET, and MHT CET learners with classroom, online, and hybrid batches.
          </p>
          <p className="mt-5 text-sm font-bold text-slate-400">
            Phone: +91 98765 43210 | Email: admissions@dnyansagar.com
          </p>
        </div>
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-cyan-300">
            Explore
          </p>
          <div className="mt-4 grid gap-3 text-sm font-bold text-slate-300">
            <Link href="/batches">Batches</Link>
            <Link href="/download-app">Download App</Link>
            <Link href="/contact">Contact</Link>
            <Link href="/dashboard">Student Dashboard</Link>
          </div>
        </div>
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-cyan-300">
            Campus
          </p>
          <p className="mt-4 text-sm font-semibold leading-6 text-slate-300">
            Dnyansagar Classes, Main Road, Pune, Maharashtra 411001.
          </p>
          <Link
            href="/contact"
            className="mt-5 inline-flex rounded-2xl bg-white px-5 py-3 text-sm font-bold text-slate-950"
          >
            Get directions
          </Link>
        </div>
      </div>
    </footer>
  );
}
