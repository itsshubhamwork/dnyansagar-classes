import Link from "next/link";
import { Apple, Bell, BookOpen, CheckCircle2, Download, Play, Smartphone, Video } from "lucide-react";
import { Footer } from "@/components/edtech/Footer";
import { WhatsAppWidget } from "@/components/edtech/WhatsAppWidget";
import { Navbar } from "@/components/Navbar";
import { Button, Card, Badge } from "@/components/ui/AppUi";

const features = [
  ["Recorded lectures", "Watch unlocked lectures with notes and completion tracking.", <Video key="video" className="size-5" />],
  ["PDF notes", "Download faculty resources from every purchased batch.", <BookOpen key="book" className="size-5" />],
  ["Live reminders", "Get class, test, and announcement updates in one place.", <Bell key="bell" className="size-5" />],
];

function LaunchQrCode() {
  const filled = new Set([0, 1, 2, 5, 10, 15, 20, 21, 22, 4, 9, 14, 19, 24, 3, 6, 8, 12, 16, 18, 23]);
  return (
    <div className="rounded-[2rem] border border-[var(--line)] bg-white p-5 shadow-2xl shadow-black/20">
      <div className="grid size-44 grid-cols-5 gap-2">
        {Array.from({ length: 25 }).map((_, index) => (
          <span key={index} className={`rounded-lg ${filled.has(index) ? "theme-gradient" : "bg-slate-100"}`} />
        ))}
      </div>
      <p className="mt-4 text-center text-xs font-bold uppercase tracking-[0.16em] text-slate-500">Launch QR</p>
    </div>
  );
}

function PhoneMockup() {
  return (
    <div className="animate-float relative mx-auto w-full max-w-[360px]">
      <div className="absolute -left-10 top-16 h-24 w-24 rounded-full bg-cyan-400/20 blur-2xl" />
      <div className="absolute -right-8 bottom-16 h-28 w-28 rounded-full bg-violet-500/20 blur-2xl" />
      <div className="relative rounded-[2.4rem] border border-white/15 bg-slate-950 p-3 shadow-2xl shadow-black/50">
        <div className="rounded-[2rem] border border-white/10 bg-[#070b14] p-4">
          <div className="mx-auto mb-5 h-1.5 w-20 rounded-full bg-white/20" />
          <div className="rounded-2xl theme-gradient p-4">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-white/80">Today</p>
            <h3 className="mt-2 text-xl font-bold text-white">Continue Physics</h3>
            <p className="mt-1 text-sm text-white/80">Kinematics lecture 08</p>
          </div>
          <div className="mt-4 space-y-3">
            {["NEET Biology", "JEE Maths", "MHT-CET Tests"].map((item, index) => (
              <div key={item} className="rounded-2xl border border-white/10 bg-white/[0.06] p-3">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-bold text-white">{item}</p>
                  <CheckCircle2 className={`size-4 ${index === 0 ? "text-emerald-300" : "text-zinc-500"}`} />
                </div>
                <div className="mt-3 h-2 rounded-full bg-white/10">
                  <div className="h-2 rounded-full theme-gradient" style={{ width: `${55 + index * 12}%` }} />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2">
            {["Notes", "Tests", "Doubts"].map((item) => (
              <div key={item} className="rounded-xl bg-white/[0.06] p-2 text-center text-xs font-bold text-zinc-300">{item}</div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function DownloadAppPage() {
  return (
    <main className="premium-shell text-white">
      <Navbar />
      <section className="overflow-hidden px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[1fr_420px] lg:items-center">
          <div>
            <div className="flex flex-wrap gap-2">
              <Badge tone="cyan">Launching Soon</Badge>
              <Badge tone="violet">Android + iOS</Badge>
            </div>
            <h1 className="mt-6 max-w-4xl text-4xl font-bold tracking-tight sm:text-5xl lg:text-7xl">
              Dnyansagar app is almost ready.
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-zinc-400 sm:text-lg">
              A premium mobile learning experience for lectures, notes, announcements, tests, and progress tracking is launching soon for every enrolled student.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <button type="button" className="inline-flex items-center justify-center gap-3 rounded-2xl bg-white px-6 py-4 text-sm font-bold text-slate-950 shadow-xl shadow-black/20 transition hover:-translate-y-1">
                <Play className="size-5 fill-slate-950" />
                Android App
                <span className="text-xs text-slate-500">Coming soon</span>
              </button>
              <button type="button" className="inline-flex items-center justify-center gap-3 rounded-2xl border border-white/10 bg-white/[0.07] px-6 py-4 text-sm font-bold text-white transition hover:-translate-y-1 hover:bg-white/[0.11]">
                <Apple className="size-5" />
                iOS App
                <span className="text-xs text-zinc-400">Notify me</span>
              </button>
            </div>
            <div className="mt-8 grid gap-3 sm:grid-cols-3">
              {["Offline downloads", "Fast lecture resume", "Smart reminders"].map((item) => (
                <div key={item} className="rounded-2xl border border-[var(--line)] bg-[var(--panel)] p-4 text-sm font-bold text-[var(--foreground)] shadow-xl shadow-black/10">
                  {item}
                </div>
              ))}
            </div>
          </div>
          <PhoneMockup />
        </div>
      </section>

      <section className="px-4 pb-16 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-7xl gap-5 md:grid-cols-3">
          {features.map(([title, description, icon]) => (
            <Card key={String(title)} className="p-6 transition hover:-translate-y-1">
              <span className="grid size-12 place-items-center rounded-2xl bg-white/[0.08] text-cyan-200">{icon}</span>
              <h2 className="mt-5 text-xl font-bold text-white">{title}</h2>
              <p className="mt-2 text-sm leading-6 text-zinc-400">{description}</p>
            </Card>
          ))}
        </div>
      </section>

      <section className="px-4 pb-16 sm:px-6 lg:px-8">
        <Card className="mx-auto grid max-w-7xl gap-8 overflow-hidden p-6 sm:p-8 lg:grid-cols-[1fr_auto] lg:items-center">
          <div>
            <div className="flex items-center gap-3">
              <span className="grid size-12 place-items-center rounded-2xl bg-white/[0.08] text-cyan-200"><Smartphone className="size-5" /></span>
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-cyan-300">Already enrolled?</p>
                <h2 className="text-2xl font-bold">Open your student dashboard now.</h2>
              </div>
            </div>
            <p className="mt-4 max-w-2xl text-sm leading-6 text-zinc-400">
              Scan-ready QR placeholders are prepared for launch day. Until the native app release, the web dashboard gives students full access to purchased batches, lectures, notes, and progress.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/contact"><Button tone="secondary">Notify Me</Button></Link>
              <Link href="/dashboard">
                <Button>
                  <Download className="size-4" />
                  Open Dashboard
                </Button>
              </Link>
            </div>
          </div>
          <LaunchQrCode />
        </Card>
      </section>

      <Footer />
      <WhatsAppWidget />
    </main>
  );
}
