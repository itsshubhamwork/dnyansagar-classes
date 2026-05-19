import Image from "next/image";
import Link from "next/link";
import { FeaturedBatches } from "@/components/edtech/FeaturedBatches";
import { Footer } from "@/components/edtech/Footer";
import { SectionHeading } from "@/components/edtech/SectionHeading";
import { WhatsAppWidget } from "@/components/edtech/WhatsAppWidget";
import { Navbar } from "@/components/Navbar";
import { getFirestoreBatches } from "@/lib/edtech";

export const revalidate = 60;

const results = [
  { value: "1,200+", label: "Selections and qualified students" },
  { value: "98.8", label: "Best JEE Main percentile" },
  { value: "670", label: "Highest NEET score" },
  { value: "24/7", label: "WhatsApp academic support" },
];

const testimonials = [
  {
    quote: "The hybrid batch gave me classroom discipline and recordings for revision. My mock scores became consistent.",
    name: "Aarav S.",
    result: "JEE Main 98.4 percentile",
  },
  {
    quote: "The NCERT biology plan was clean. Daily tests and error notebooks changed how I revised.",
    name: "Mitali P.",
    result: "NEET 641 marks",
  },
  {
    quote: "CET speed sessions helped me stop overthinking. The offline test reviews were the turning point.",
    name: "Tanay K.",
    result: "MHT CET 96.7 percentile",
  },
];

const whyChooseUs = [
  "Offline, online, and hybrid batches under one learning system",
  "Firestore-backed student access after successful payment",
  "Recorded lectures, PDF notes, announcements, and test analytics",
  "Faculty-led doubt resolution with WhatsApp support",
];

export default async function Home() {
  const featuredBatches = await getFirestoreBatches(6).catch(() => []);

  return (
    <main className="premium-shell text-white">
      <Navbar />

      <section className="premium-grid relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_20%,rgba(34,211,238,.18),transparent_28%),radial-gradient(circle_at_85%_0%,rgba(139,92,246,.22),transparent_26%),linear-gradient(180deg,rgba(7,11,20,.1)_0%,rgba(7,11,20,.78)_100%)]" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 md:py-24 lg:grid-cols-[1.05fr_0.95fr] lg:px-8">
          <div className="animate-fade-up">
            <div className="inline-flex rounded-full border border-white/10 bg-white/[0.08] px-4 py-2 text-sm font-bold text-cyan-200 shadow-sm backdrop-blur">
              Premium IIT JEE, NEET and MHT CET preparation
            </div>
            <h1 className="mt-7 max-w-4xl text-5xl font-black leading-[1.02] tracking-tight md:text-7xl">
              Learn like a top ranker with classroom rigor and app-first access.
            </h1>
            <p className="mt-6 max-w-2xl text-lg font-medium leading-8 text-zinc-400 md:text-xl">
              Dnyansagar Classes combines premium teaching, structured tests, recorded lectures, notes, and Cashfree Sandbox-ready purchase flow in one Firebase-powered platform.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/batches"
                className="rounded-2xl bg-gradient-to-r from-cyan-400 to-violet-500 px-7 py-4 text-center text-base font-bold text-white shadow-xl shadow-cyan-500/20 transition hover:-translate-y-1"
              >
                Explore Batches
              </Link>
              <Link
                href="/signup"
                className="rounded-2xl border border-white/10 bg-white/[0.07] px-7 py-4 text-center text-base font-bold text-white transition hover:-translate-y-1 hover:bg-white/[0.12]"
              >
                Register First
              </Link>
            </div>
            <div className="mt-10 grid max-w-2xl grid-cols-3 gap-3">
              {["Offline", "Online", "Hybrid"].map((item) => (
                <div key={item} className="glass-panel rounded-3xl p-4 text-center">
                  <p className="text-lg font-black">{item}</p>
                  <p className="mt-1 text-xs font-bold text-zinc-400">Batch mode</p>
                </div>
              ))}
            </div>
          </div>

          <div className="relative animate-float">
            <div className="glass-panel rounded-[2rem] p-3">
              <div className="relative min-h-[520px] overflow-hidden rounded-[1.6rem] bg-slate-950">
                <Image
                  src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1200&q=85"
                  alt="Students learning at Dnyansagar Classes"
                  fill
                  priority
                  className="object-cover opacity-80"
                  sizes="(min-width: 1024px) 46vw, 100vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-5 text-white">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-3xl bg-white/15 p-4 backdrop-blur">
                      <p className="text-3xl font-black">45+</p>
                      <p className="text-sm font-semibold text-slate-100">Weekly live sessions</p>
                    </div>
                    <div className="rounded-3xl bg-gradient-to-r from-cyan-400 to-violet-500 p-4 text-white">
                      <p className="text-3xl font-black">3x</p>
                      <p className="text-sm font-black">Revision cycles</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <SectionHeading
            eyebrow="Featured batches"
            title="Clear batch choices before you pay"
            description="Every card shows batch type, price, features, duration, subjects, and teachers so students know exactly what they are buying."
          />
          <div className="mt-12">
            <FeaturedBatches initialBatches={featuredBatches} />
          </div>
        </div>
      </section>

      <section id="results" className="px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl rounded-[2rem] bg-slate-950 p-8 text-white shadow-2xl shadow-slate-900/20 md:p-12">
          <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
            <div>
              <p className="text-sm font-black uppercase tracking-[0.22em] text-emerald-300">Results</p>
              <h2 className="mt-3 text-4xl font-black tracking-tight md:text-5xl">
                Outcomes powered by tests, doubt support, and consistent review.
              </h2>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {results.map((item) => (
                <div key={item.label} className="rounded-3xl bg-white/10 p-6 backdrop-blur">
                  <p className="text-4xl font-black text-emerald-300">{item.value}</p>
                  <p className="mt-2 text-sm font-bold text-slate-200">{item.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <SectionHeading
            eyebrow="Why choose us"
            title="The discipline of offline coaching with the flexibility of online learning"
          />
          <div className="mt-12 grid gap-5 md:grid-cols-2">
            {whyChooseUs.map((item, index) => (
              <div key={item} className="rounded-2xl border border-white/10 bg-white/[0.055] p-6 shadow-xl shadow-black/20 backdrop-blur-2xl">
                <span className="grid size-11 place-items-center rounded-2xl bg-gradient-to-r from-cyan-400 to-violet-500 text-lg font-black text-white">
                  {index + 1}
                </span>
                <p className="mt-5 text-xl font-bold text-white">{item}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <SectionHeading eyebrow="Testimonials" title="Students feel the structure" />
          <div className="mt-12 grid gap-6 lg:grid-cols-3">
            {testimonials.map((testimonial) => (
              <figure key={testimonial.name} className="rounded-2xl border border-white/10 bg-white/[0.055] p-6 shadow-xl shadow-black/20 backdrop-blur-2xl">
                <blockquote className="text-lg font-medium leading-8 text-zinc-200">
                  &quot;{testimonial.quote}&quot;
                </blockquote>
                <figcaption className="mt-6 border-t border-white/10 pt-5">
                  <p className="font-black">{testimonial.name}</p>
                  <p className="mt-1 text-sm font-bold text-cyan-300">{testimonial.result}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section className="px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-7xl gap-8 rounded-2xl border border-white/10 bg-white/[0.055] p-8 shadow-xl shadow-black/20 backdrop-blur-2xl lg:grid-cols-[1fr_360px] lg:items-center">
          <div>
            <p className="text-sm font-black uppercase tracking-[0.22em] text-emerald-600">Download app</p>
            <h2 className="mt-3 text-4xl font-black tracking-tight">Continue learning from your phone.</h2>
            <p className="mt-4 max-w-2xl text-base font-medium leading-7 text-zinc-400">
              Access purchased batches, lectures, PDF notes, announcements, and test updates from the Dnyansagar app experience.
            </p>
          </div>
          <Link href="/download-app" className="rounded-2xl bg-gradient-to-r from-cyan-400 to-violet-500 px-7 py-4 text-center text-base font-bold text-white">
            Download App
          </Link>
        </div>
      </section>

      <section className="px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl rounded-[2rem] bg-gradient-to-br from-slate-950 to-emerald-900 p-8 text-white md:p-12">
          <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-center">
            <div>
              <p className="text-sm font-black uppercase tracking-[0.22em] text-emerald-300">Admissions open</p>
              <h2 className="mt-3 text-4xl font-black tracking-tight">Register before purchasing your batch.</h2>
              <p className="mt-4 max-w-2xl text-slate-200">
                The platform grants access only after login and successful payment, keeping every purchase tied to a verified student profile.
              </p>
            </div>
            <Link href="/signup" className="rounded-full bg-white px-7 py-4 text-center text-base font-black text-slate-950">
              Create Account
            </Link>
          </div>
        </div>
      </section>

      <Footer />
      <WhatsAppWidget />
    </main>
  );
}
