"use client";

import Link from "next/link";
import Image from "next/image";
import { EmptyState } from "@/components/edtech/EmptyState";
import { SkeletonCards } from "@/components/edtech/Skeleton";
import { Navbar } from "@/components/Navbar";
import { useAuth } from "@/context/AuthContext";
import { useLearningDashboard } from "@/hooks/useEdtech";

export default function MyCoursesPage() {
  const { user, loading: authLoading } = useAuth();
  const { courses, loading } = useLearningDashboard(user?.uid);

  if (authLoading) {
    return <main className="grid min-h-screen place-items-center bg-slate-950 text-white">Loading courses...</main>;
  }

  if (!user) {
    return (
      <main className="min-h-screen bg-[#f7fbff] text-slate-950">
        <Navbar />
        <section className="mx-auto max-w-3xl px-4 py-20 text-center">
          <EmptyState
            title="Login required"
            description="Login to view purchased courses."
            action={<Link href="/login?next=/my-courses" className="rounded-full bg-slate-950 px-6 py-3 text-sm font-black text-white">Login</Link>}
          />
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f7fbff] text-slate-950">
      <Navbar />
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <p className="text-sm font-black uppercase tracking-[0.18em] text-cyan-700">My courses</p>
        <h1 className="mt-2 text-4xl font-black">Purchased Batches</h1>
        <div className="mt-8">
          {loading ? (
            <SkeletonCards />
          ) : courses.length ? (
            <div className="grid gap-5 lg:grid-cols-3">
              {courses.map((course) => (
                <article key={course.batch.id} className="overflow-hidden rounded-3xl border border-white/70 bg-white/85 shadow-xl shadow-slate-200/70 backdrop-blur">
                  <div className="relative h-44 bg-slate-200">
                    {course.batch.thumbnailUrl ? <Image src={course.batch.thumbnailUrl} alt={course.batch.title} fill sizes="(min-width: 1024px) 33vw, 100vw" className="object-cover" /> : null}
                  </div>
                  <div className="p-6">
                    <p className="text-xs font-black uppercase tracking-[0.18em] text-cyan-700">{course.batch.type} Batch</p>
                    <h2 className="mt-3 text-2xl font-black">{course.batch.title}</h2>
                    <p className="mt-3 text-sm font-semibold leading-6 text-slate-600">{course.batch.description}</p>
                    <div className="mt-5 h-3 rounded-full bg-slate-100">
                      <div className="h-3 rounded-full bg-cyan-600" style={{ width: `${course.progressPercent}%` }} />
                    </div>
                    <div className="mt-3 flex items-center justify-between text-xs font-black uppercase tracking-[0.12em] text-slate-400">
                      <span>{course.completedLectures}/{course.totalLectures} lectures</span>
                      <span>{course.progressPercent}%</span>
                    </div>
                    <Link href={course.resumeLectureId ? `/lecture/${course.resumeLectureId}` : `/batch/${course.batch.id}`} className="mt-5 inline-flex rounded-2xl bg-slate-950 px-5 py-3 text-sm font-black text-white">
                      Continue Learning
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <EmptyState
              title="No purchased courses yet"
              description="Buy a batch to unlock modules, video lectures, and notes."
              action={<Link href="/batches" className="rounded-full bg-slate-950 px-6 py-3 text-sm font-black text-white">Browse Batches</Link>}
            />
          )}
        </div>
      </section>
    </main>
  );
}
