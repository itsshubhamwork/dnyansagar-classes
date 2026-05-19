"use client";

import Link from "next/link";
import Image from "next/image";
import { use, useEffect, useMemo, useState } from "react";
import { CheckCircle2, ChevronDown, ChevronLeft, ChevronRight, Download, MessageCircle, Play, Search, Video } from "lucide-react";
import { EmptyState } from "@/components/edtech/EmptyState";
import { Navbar } from "@/components/Navbar";
import { Badge, Button, Card } from "@/components/ui/AppUi";
import { useAuth } from "@/context/AuthContext";
import {
  BatchModule,
  EdtechBatch,
  Lecture,
  LectureProgress,
  getBatchProgress,
  getLectureById,
  hasPurchasedBatch,
  markLectureCompleted,
} from "@/lib/edtech";
import { getYoutubeThumbnail, optimizeCloudinaryUrl, toVideoEmbedUrl } from "@/lib/media";

export default function LecturePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { user, loading: authLoading } = useAuth();
  const [batch, setBatch] = useState<EdtechBatch | null>(null);
  const [module, setModule] = useState<BatchModule | null>(null);
  const [lecture, setLecture] = useState<Lecture | null>(null);
  const [owned, setOwned] = useState(false);
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState<LectureProgress[]>([]);
  const [completed, setCompleted] = useState(false);
  const [showPlayer, setShowPlayer] = useState(false);
  const [expandedModules, setExpandedModules] = useState<Set<string>>(new Set());
  const [lectureSearch, setLectureSearch] = useState("");

  useEffect(() => {
    getLectureById(id)
      .then((result) => {
        if (!result) return;
        setBatch(result.batch);
        setModule(result.module);
        setLecture(result.lecture);
      })
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (!user || !batch) {
      setOwned(false);
      return;
    }
    const currentUser = user;
    const currentBatch = batch;

    async function loadAccessAndProgress() {
      const hasAccess = await hasPurchasedBatch(currentUser.uid, currentBatch.id);
      setOwned(hasAccess);

      if (hasAccess) {
        const items = await getBatchProgress(currentUser.uid, currentBatch.id);
        setProgress(items);
        const current = items.find((item) => item.lectureId === id);
        const currentCompleted = Boolean(current?.completed);
        setCompleted(currentCompleted);
        await markLectureCompleted({
          userId: currentUser.uid,
          batchId: currentBatch.id,
          moduleId: module?.id,
          lectureId: id,
          completed: currentCompleted,
        });
      }
    }

    loadAccessAndProgress().catch(() => setOwned(false));
  }, [batch, id, module?.id, user]);

  const embedUrl = useMemo(() => (lecture ? toVideoEmbedUrl(lecture.videoUrl) : ""), [lecture]);
  const thumbnailUrl = useMemo(
    () => (lecture ? getYoutubeThumbnail(lecture.videoUrl) || optimizeCloudinaryUrl(lecture.imageUrl) || optimizeCloudinaryUrl(batch?.thumbnailUrl) : ""),
    [batch?.thumbnailUrl, lecture],
  );
  const completedIds = useMemo(
    () => new Set(progress.filter((item) => item.completed).map((item) => item.lectureId)),
    [progress],
  );
  const totalLectures = batch?.modules.reduce((total, item) => total + item.lectures.length, 0) ?? 0;
  const progressPercent = totalLectures ? Math.round((completedIds.size / totalLectures) * 100) : 0;
  const flatLectures = useMemo(
    () => batch?.modules.flatMap((batchModule) => batchModule.lectures.map((item) => ({ ...item, moduleId: batchModule.id, moduleTitle: batchModule.title }))) ?? [],
    [batch?.modules],
  );
  const currentIndex = flatLectures.findIndex((item) => item.id === lecture?.id);
  const previousLecture = currentIndex > 0 ? flatLectures[currentIndex - 1] : null;
  const nextLecture = currentIndex >= 0 && currentIndex < flatLectures.length - 1 ? flatLectures[currentIndex + 1] : null;
  const normalizedLectureSearch = lectureSearch.trim().toLowerCase();

  useEffect(() => {
    setShowPlayer(false);
  }, [lecture?.id]);

  useEffect(() => {
    if (module?.id) setExpandedModules((current) => new Set(current).add(module.id));
  }, [module?.id]);

  async function toggleComplete() {
    if (!user || !batch || !lecture) return;
    const next = !completed;
    setCompleted(next);
    setProgress((items) => [
      ...items.filter((item) => item.lectureId !== lecture.id),
      {
        userId: user.uid,
        batchId: batch.id,
        moduleId: module?.id,
        lectureId: lecture.id,
        completed: next,
      },
    ]);
    await markLectureCompleted({
      userId: user.uid,
      batchId: batch.id,
      moduleId: module?.id,
      lectureId: lecture.id,
      completed: next,
    });
  }

  if (loading || authLoading) {
    return <main className="grid min-h-screen place-items-center bg-slate-950 text-white">Loading lecture...</main>;
  }

  if (!user) {
    return (
      <main className="min-h-screen bg-[#f7fbff] text-slate-950">
        <Navbar />
        <section className="mx-auto max-w-3xl px-4 py-20">
          <EmptyState title="Login required" description="Please login to watch purchased lectures." action={<Link href={`/login?next=/lecture/${id}`} className="rounded-full bg-slate-950 px-6 py-3 text-sm font-black text-white">Login</Link>} />
        </section>
      </main>
    );
  }

  if (!batch || !lecture || !module) {
    return (
      <main className="min-h-screen bg-[#f7fbff] text-slate-950">
        <Navbar />
        <section className="mx-auto max-w-3xl px-4 py-20">
          <EmptyState title="Lecture not found" description="The requested lecture does not exist." />
        </section>
      </main>
    );
  }

  if (!owned) {
    return (
      <main className="min-h-screen bg-[#f7fbff] text-slate-950">
        <Navbar />
        <section className="mx-auto max-w-3xl px-4 py-20">
          <EmptyState
            title="Lecture locked"
            description="Purchase this batch to unlock the video player and notes."
            action={<Link href={`/batch/${batch.id}`} className="rounded-full bg-slate-950 px-6 py-3 text-sm font-black text-white">Buy Batch</Link>}
          />
        </section>
      </main>
    );
  }

  return (
    <main className="premium-shell text-white">
      <Navbar />
      <section className="border-b border-white/10 px-4 py-4 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-cyan-300">{batch.title}</p>
            <h1 className="mt-1 text-2xl font-bold sm:text-3xl">{lecture.title}</h1>
          </div>
          <div className="min-w-0 lg:w-80">
            <div className="flex items-center justify-between text-xs font-bold uppercase tracking-[0.14em] text-zinc-400">
              <span>Course progress</span>
              <span>{progressPercent}%</span>
            </div>
            <div className="mt-2 h-2.5 rounded-full bg-white/[0.08]">
              <div className="h-2.5 rounded-full bg-gradient-to-r from-cyan-400 to-violet-500" style={{ width: `${progressPercent}%` }} />
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[minmax(0,1fr)_380px] lg:px-8">
        <section className="min-w-0 space-y-6">
          <div className="overflow-hidden rounded-2xl border border-white/10 bg-black shadow-2xl shadow-black/40">
            {showPlayer ? (
              <iframe
                title={lecture.title}
                src={embedUrl}
                className="aspect-video w-full"
                loading="lazy"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            ) : (
              <button type="button" onClick={() => setShowPlayer(true)} className="relative block aspect-video w-full overflow-hidden text-left">
                {thumbnailUrl ? (
                  <Image src={thumbnailUrl} alt={`${lecture.title} video thumbnail`} fill priority sizes="(min-width: 1024px) calc(100vw - 380px), 100vw" className="object-cover opacity-80" />
                ) : null}
                <span className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-black/10" />
                <span className="absolute left-1/2 top-1/2 grid size-20 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-slate-950 shadow-2xl">
                  <Play className="size-8 fill-slate-950" />
                </span>
              </button>
            )}
          </div>

          <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
            <Card className="p-5 sm:p-6">
              <div className="flex flex-wrap gap-2">
                <Badge>{module.title}</Badge>
                <Badge tone={completed ? "emerald" : "zinc"}>{completed ? "Completed" : "In progress"}</Badge>
              </div>
              <h2 className="mt-4 text-2xl font-bold sm:text-3xl">{lecture.title}</h2>
              <p className="mt-3 text-sm font-medium leading-6 text-zinc-400">
                {lecture.duration} | Your last watched lecture is saved automatically.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Button type="button" onClick={toggleComplete} tone={completed ? "secondary" : "primary"}>
                  <CheckCircle2 className="size-4" />
                  {completed ? "Marked Completed" : "Mark Completed"}
                </Button>
                {previousLecture ? (
                  <Link href={`/lecture/${previousLecture.id}`}><Button tone="secondary"><ChevronLeft className="size-4" /> Previous</Button></Link>
                ) : null}
                {nextLecture ? (
                  <Link href={`/lecture/${nextLecture.id}`}><Button tone="secondary">Next <ChevronRight className="size-4" /></Button></Link>
                ) : null}
              </div>
            </Card>
            <Card as="aside" className="p-5 sm:p-6">
              <h3 className="text-xl font-bold">Lecture resources</h3>
              {lecture.notesUrl ? (
                <a href={lecture.notesUrl} target="_blank" rel="noreferrer" className="mt-4 flex items-center justify-center gap-2 rounded-2xl bg-white px-5 py-3 text-center text-sm font-bold text-slate-950 transition hover:-translate-y-0.5">
                  <Download className="size-4" />
                  Download Notes
                </a>
              ) : (
                <p className="mt-4 rounded-2xl border border-white/10 bg-white/[0.055] p-4 text-sm font-medium text-zinc-400">No PDF notes uploaded for this lecture yet.</p>
              )}
              {lecture.imageUrl ? (
                <a href={lecture.imageUrl} target="_blank" rel="noreferrer" className="mt-3 block overflow-hidden rounded-2xl border border-white/10 bg-white/5">
                  <Image src={optimizeCloudinaryUrl(lecture.imageUrl)} alt={`${lecture.title} attachment`} width={960} height={540} className="aspect-video w-full object-cover" />
                </a>
              ) : null}
              <Link href="/dashboard" className="mt-3 block rounded-2xl border border-white/15 px-5 py-3 text-center text-sm font-bold text-white transition hover:bg-white/[0.08]">
                Back to Dashboard
              </Link>
            </Card>
          </div>

          <Card className="p-5 sm:p-6">
            <div className="flex items-center gap-3">
              <span className="grid size-11 place-items-center rounded-2xl bg-cyan-400/10 text-cyan-200"><MessageCircle className="size-5" /></span>
              <div>
                <h3 className="text-xl font-bold">Comments and doubts</h3>
                <p className="text-sm text-zinc-400">Ask doubts from your mentor team after watching this lecture.</p>
              </div>
            </div>
            <textarea className="mt-5 min-h-28 w-full rounded-2xl border border-white/10 bg-white/[0.055] p-4 text-sm font-medium text-white outline-none placeholder:text-zinc-500 focus:border-cyan-300/60 focus:ring-4 focus:ring-cyan-300/10" placeholder="Write your doubt..." />
            <div className="mt-3 flex justify-end"><Button tone="secondary">Post Doubt</Button></div>
          </Card>
        </section>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <Card className="max-h-[calc(100vh-7rem)] overflow-hidden">
            <div className="border-b border-white/10 p-5">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-cyan-300">Curriculum</p>
                  <h2 className="mt-1 text-xl font-bold">Modules</h2>
                </div>
                <Badge tone="violet">{completedIds.size}/{totalLectures}</Badge>
              </div>
              <div className="mt-4 flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.07] px-4 py-3">
                <Search className="size-4 text-zinc-500" />
                <input
                  value={lectureSearch}
                  onChange={(event) => setLectureSearch(event.target.value)}
                  placeholder="Search lectures"
                  className="w-full bg-transparent text-sm font-semibold text-white outline-none placeholder:text-zinc-500"
                />
              </div>
            </div>
            <div className="max-h-[calc(100vh-14rem)] overflow-y-auto p-3">
              {batch.modules.map((batchModule) => {
                const open = expandedModules.has(batchModule.id);
                const moduleCompleted = batchModule.lectures.filter((item) => completedIds.has(item.id) || (item.id === lecture.id && completed)).length;
                return (
                  <div key={batchModule.id} className="mb-2 rounded-2xl border border-white/10 bg-white/[0.04]">
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedModules((current) => {
                          const next = new Set(current);
                          if (next.has(batchModule.id)) next.delete(batchModule.id);
                          else next.add(batchModule.id);
                          return next;
                        })
                      }
                      className="flex w-full items-center justify-between gap-3 p-4 text-left"
                    >
                      <span>
                        <span className="block text-sm font-bold text-white">{batchModule.title}</span>
                        <span className="mt-1 block text-xs font-medium text-zinc-500">{moduleCompleted}/{batchModule.lectures.length} completed</span>
                      </span>
                      <ChevronDown className={`size-4 shrink-0 text-zinc-400 transition ${open ? "rotate-180" : ""}`} />
                    </button>
                    {open ? (
                      <div className="space-y-2 px-2 pb-3">
                        {batchModule.lectures
                          .filter((item) => !normalizedLectureSearch || `${item.title} ${item.duration}`.toLowerCase().includes(normalizedLectureSearch))
                          .map((item) => {
                          const done = completedIds.has(item.id) || (item.id === lecture.id && completed);
                          const active = item.id === lecture.id;
                          return (
                            <Link
                              key={item.id}
                              href={`/lecture/${item.id}`}
                              className={`flex items-start gap-3 rounded-xl border px-3 py-3 text-sm transition ${
                                active
                                  ? "border-cyan-300/40 bg-cyan-400/12 text-white shadow-lg shadow-cyan-500/10"
                                  : "border-transparent text-zinc-300 hover:border-white/10 hover:bg-white/[0.07]"
                              }`}
                            >
                              <span className={`mt-0.5 grid size-6 shrink-0 place-items-center rounded-full ${done ? "bg-emerald-400 text-slate-950" : "bg-white/10 text-zinc-500"}`}>
                                {done ? <CheckCircle2 className="size-4" /> : <Video className="size-3.5" />}
                              </span>
                              <span className="min-w-0">
                                <span className="block font-semibold">{item.title}</span>
                                <span className="mt-0.5 block text-xs text-zinc-500">{item.duration}</span>
                              </span>
                            </Link>
                          );
                          })}
                        {normalizedLectureSearch && !batchModule.lectures.some((item) => `${item.title} ${item.duration}`.toLowerCase().includes(normalizedLectureSearch)) ? (
                          <p className="px-3 py-2 text-xs font-medium text-zinc-500">No matching lectures in this module.</p>
                        ) : null}
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </Card>
        </aside>
      </div>
    </main>
  );
}
