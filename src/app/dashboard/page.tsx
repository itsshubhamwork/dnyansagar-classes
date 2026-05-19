"use client";

import Link from "next/link";
import Image from "next/image";
import { memo, useMemo } from "react";
import { Bell, CalendarDays, LineChart, Sparkles } from "lucide-react";
import { SkeletonCards } from "@/components/edtech/Skeleton";
import { LoadingScreen } from "@/components/LoadingScreen";
import { Navbar } from "@/components/Navbar";
import { Button, Card, EmptyState as PremiumEmptyState } from "@/components/ui/AppUi";
import { useLearningDashboard } from "@/hooks/useEdtech";
import { useRequireAuth } from "@/hooks/useAuthGuard";
import { optimizeCloudinaryUrl } from "@/lib/media";

export default function DashboardPage() {
  const { user, profile, loading } = useRequireAuth();
  const { courses, recentLectures, loading: loadingCourses } = useLearningDashboard(user?.uid);

  const stats = useMemo(() => {
    const totalLectures = courses.reduce((total, course) => total + course.totalLectures, 0);
    const completedLectures = courses.reduce((total, course) => total + course.completedLectures, 0);
    const overallProgress = totalLectures ? Math.round((completedLectures / totalLectures) * 100) : 0;
    return { totalLectures, completedLectures, overallProgress };
  }, [courses]);
  const resources = useMemo(
    () =>
      courses.flatMap((course) =>
        course.batch.modules.flatMap((module) =>
          module.lectures
            .filter((lecture) => lecture.notesUrl)
            .map((lecture) => ({
              id: lecture.id,
              title: lecture.notesTitle || lecture.title,
              url: lecture.notesUrl || "",
            })),
        ),
      ),
    [courses],
  );
  const upcomingClasses = useMemo(
    () =>
      courses.slice(0, 3).map((course, index) => ({
        id: course.batch.id,
        title: course.recentLectureTitle || course.batch.modules[0]?.lectures[0]?.title || "Strategy session",
        batchTitle: course.batch.title,
        time: index === 0 ? "Today, 7:00 PM" : index === 1 ? "Tomorrow, 6:30 PM" : "Friday, 8:00 PM",
      })),
    [courses],
  );

  if (loading || (!user && !loading)) {
    return <LoadingScreen label="Loading dashboard" />;
  }

  return (
    <main className="premium-shell text-white">
      <Navbar />
      <section className="relative overflow-hidden px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        <div className="relative mx-auto max-w-7xl rounded-2xl border border-white/10 bg-white/[0.055] p-5 shadow-xl shadow-black/20 backdrop-blur-2xl sm:p-8">
          <p className="text-sm font-black uppercase tracking-[0.22em] text-cyan-300">Student dashboard</p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
            Welcome, {profile?.name || user?.displayName || "Student"}
          </h1>
          <p className="mt-4 max-w-2xl text-sm font-medium leading-6 text-zinc-400 sm:text-base">
            Your active batches, lecture progress, resources, and next actions are organized for quick study sessions.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/my-courses"><Button>My Courses</Button></Link>
            <Link href="/batches"><Button tone="secondary">Explore Batches</Button></Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8">
        <div className="grid gap-5 md:grid-cols-4">
          {[
            ["Purchased batches", courses.length.toString()],
            ["Completed lectures", stats.completedLectures.toString()],
            ["Unlocked lectures", stats.totalLectures.toString()],
            ["Overall progress", `${stats.overallProgress}%`],
          ].map(([label, value]) => (
            <DashboardStat key={label} label={label} value={value} />
          ))}
        </div>

        <div className="mt-8">
          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-cyan-300">Resume</p>
              <h2 className="text-2xl font-bold">Continue Learning</h2>
            </div>
          </div>
          {loadingCourses ? (
            <SkeletonCards />
          ) : courses.length ? (
            <div className="grid gap-5 lg:grid-cols-3">
              {courses.map((course) => (
                <article key={course.batch.id} className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.055] shadow-xl shadow-black/20 backdrop-blur-2xl transition hover:-translate-y-1 hover:border-cyan-300/30">
                  <div className="relative h-44 bg-slate-200">
                    {course.batch.thumbnailUrl ? <Image src={optimizeCloudinaryUrl(course.batch.thumbnailUrl)} alt={course.batch.title} fill sizes="(min-width: 1024px) 33vw, 100vw" className="object-cover" /> : null}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#070b14] via-transparent to-transparent" />
                  </div>
                  <div className="p-6">
                    <p className="text-xs font-bold uppercase tracking-[0.18em] text-cyan-300">{course.batch.type} Batch</p>
                    <h3 className="mt-3 text-xl font-bold text-white">{course.batch.title}</h3>
                    <p className="mt-2 text-sm font-medium text-zinc-400">
                      Resume: {course.recentLectureTitle || "First lecture"}
                    </p>
                    <div className="mt-5 h-2.5 rounded-full bg-white/[0.08]">
                      <div className="h-2.5 rounded-full bg-gradient-to-r from-cyan-400 to-violet-500" style={{ width: `${course.progressPercent}%` }} />
                    </div>
                    <p className="mt-2 text-xs font-bold uppercase tracking-[0.14em] text-zinc-500">
                      {course.progressPercent}% complete
                    </p>
                    <Link href={course.resumeLectureId ? `/lecture/${course.resumeLectureId}` : `/batch/${course.batch.id}`} className="mt-5 inline-flex">
                      <Button className="w-full">Continue Learning</Button>
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <PremiumEmptyState
              title="No lectures unlocked yet"
              description="Purchase a batch to unlock modules, video lectures, and notes."
              action={<Link href="/batches"><Button>Browse Batches</Button></Link>}
            />
          )}
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_0.8fr]">
          <Card className="p-6">
            <h2 className="text-xl font-bold">Recent lectures</h2>
            <div className="mt-5 space-y-3">
              {recentLectures.length ? recentLectures.map((item) => (
                <Link key={`${item.progress.batchId}-${item.progress.lectureId}`} href={`/lecture/${item.progress.lectureId}`} className="block rounded-2xl border border-white/10 bg-white/[0.055] p-4 transition hover:bg-white/[0.09]">
                  <p className="font-bold text-white">{item.title}</p>
                  <p className="mt-1 text-sm font-medium text-zinc-400">{item.batchTitle}</p>
                </Link>
              )) : (
                <p className="rounded-2xl border border-white/10 bg-white/[0.055] p-4 text-sm font-medium text-zinc-400">Start a lecture to build your recent activity.</p>
              )}
            </div>
          </Card>
          <Card as="aside" className="p-6">
            <h2 className="text-xl font-bold">Notes and resources</h2>
            <div className="mt-5 space-y-3">
              {resources.map((resource) => (
                <a key={resource.id} href={resource.url} target="_blank" rel="noreferrer" className="block rounded-2xl border border-white/10 bg-white/[0.055] p-4 text-sm font-bold text-zinc-200 transition hover:bg-white/[0.09]">
                  {resource.title}
                </a>
              ))}
              {!resources.length ? (
                <p className="rounded-2xl border border-white/10 bg-white/[0.055] p-4 text-sm font-medium text-zinc-400">No notes uploaded yet.</p>
              ) : null}
            </div>
          </Card>
        </div>

        <div className="mt-8 grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
          <Card className="p-6">
            <div className="flex items-center gap-3">
              <span className="grid size-11 place-items-center rounded-2xl bg-white/[0.08] text-cyan-200"><CalendarDays className="size-5" /></span>
              <div>
                <h2 className="text-xl font-bold">Upcoming classes</h2>
                <p className="text-sm text-zinc-400">Your next live and revision sessions.</p>
              </div>
            </div>
            <div className="mt-5 space-y-3">
              {upcomingClasses.length ? upcomingClasses.map((item) => (
                <div key={item.id} className="rounded-2xl border border-white/10 bg-white/[0.055] p-4">
                  <p className="text-sm font-bold text-white">{item.title}</p>
                  <p className="mt-1 text-xs font-medium text-zinc-400">{item.batchTitle} | {item.time}</p>
                </div>
              )) : (
                <p className="rounded-2xl border border-white/10 bg-white/[0.055] p-4 text-sm text-zinc-400">Purchase a batch to see upcoming classes.</p>
              )}
            </div>
          </Card>
          <Card className="p-6">
            <div className="flex items-center gap-3">
              <span className="grid size-11 place-items-center rounded-2xl bg-white/[0.08] text-violet-200"><LineChart className="size-5" /></span>
              <div>
                <h2 className="text-xl font-bold">Performance snapshot</h2>
                <p className="text-sm text-zinc-400">A quick visual of your study consistency.</p>
              </div>
            </div>
            <div className="mt-6 flex h-48 items-end gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-4">
              {[42, 58, 36, 74, 68, 86, stats.overallProgress || 28].map((height, index) => (
                <div key={index} className="flex flex-1 items-end">
                  <div className="w-full rounded-t-xl theme-gradient" style={{ height: `${Math.max(12, height)}%` }} />
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div className="mt-8 grid gap-6 xl:grid-cols-2">
          <Card className="p-6">
            <div className="flex items-center gap-3">
              <span className="grid size-11 place-items-center rounded-2xl bg-white/[0.08] text-amber-200"><Bell className="size-5" /></span>
              <div>
                <h2 className="text-xl font-bold">Announcements</h2>
                <p className="text-sm text-zinc-400">Important updates from Dnyansagar Classes.</p>
              </div>
            </div>
            <div className="mt-5 space-y-3">
              {["Weekly test schedule is available in your batch resources.", "Upload your doubts before the Sunday revision class.", "New PDF notes appear automatically after faculty upload."].map((item) => (
                <p key={item} className="rounded-2xl border border-white/10 bg-white/[0.055] p-4 text-sm font-medium text-zinc-300">{item}</p>
              ))}
            </div>
          </Card>
          <Card className="p-6">
            <div className="flex items-center gap-3">
              <span className="grid size-11 place-items-center rounded-2xl bg-white/[0.08] text-cyan-200"><Sparkles className="size-5" /></span>
              <div>
                <h2 className="text-xl font-bold">Recommended next steps</h2>
                <p className="text-sm text-zinc-400">Small actions that keep learning moving.</p>
              </div>
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <Link href="/batches" className="rounded-2xl border border-white/10 bg-white/[0.055] p-4 text-sm font-bold text-zinc-200 transition hover:bg-white/[0.09]">Explore test series</Link>
              <Link href="/contact" className="rounded-2xl border border-white/10 bg-white/[0.055] p-4 text-sm font-bold text-zinc-200 transition hover:bg-white/[0.09]">Ask admission desk</Link>
            </div>
          </Card>
        </div>
      </section>
    </main>
  );
}

const DashboardStat = memo(function DashboardStat({ label, value }: { label: string; value: string }) {
  return (
    <article className="rounded-2xl border border-white/10 bg-white/[0.055] p-5 shadow-xl shadow-black/20 backdrop-blur-2xl">
      <p className="text-xs font-bold uppercase tracking-[0.16em] text-zinc-500">{label}</p>
      <p className="mt-3 text-3xl font-bold text-white">{value}</p>
    </article>
  );
});
