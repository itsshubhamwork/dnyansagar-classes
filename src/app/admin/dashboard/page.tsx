"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Bell, CreditCard, LineChart, Plus, Users } from "lucide-react";
import { AdminGuard } from "@/components/admin/AdminGuard";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminCard, StatCard, TableSkeleton } from "@/components/admin/AdminUi";
import { EmptyState } from "@/components/edtech/EmptyState";
import { AdminBatch, AdminPurchase, AdminStudent, formatAdminDate } from "@/lib/admin";
import { getRealAnalytics } from "@/lib/services/analyticsService";

export default function AdminDashboardPage() {
  const [loading, setLoading] = useState(true);
  const [batches, setBatches] = useState<AdminBatch[]>([]);
  const [purchases, setPurchases] = useState<AdminPurchase[]>([]);
  const [students, setStudents] = useState<AdminStudent[]>([]);
  const [totals, setTotals] = useState({
    totalStudents: 0,
    totalRevenue: 0,
    totalPurchases: 0,
    totalBatches: 0,
    activeStudents: 0,
    activeCourses: 0,
  });

  useEffect(() => {
    getRealAnalytics()
      .then((analytics) => {
        setBatches(analytics.batches);
        setPurchases(analytics.purchases);
        setStudents(analytics.students);
        setTotals({
          totalStudents: analytics.totalStudents,
          totalRevenue: analytics.totalRevenue,
          totalPurchases: analytics.totalPurchases,
          totalBatches: analytics.totalBatches,
          activeStudents: analytics.activeStudents,
          activeCourses: analytics.activeCourses,
        });
      })
      .catch(() => {
        setBatches([]);
        setPurchases([]);
        setStudents([]);
      })
      .finally(() => setLoading(false));
  }, []);

  const categoryStats = useMemo(() => {
    const stats = new Map<string, number>();
    batches.forEach((batch) => stats.set(batch.category, (stats.get(batch.category) ?? 0) + 1));
    return Array.from(stats.entries());
  }, [batches]);

  const maxRevenue = Math.max(...purchases.map((purchase) => purchase.amount || 0), 1);

  return (
    <AdminGuard>
      <AdminShell title="Dashboard">
        <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
          <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-6">
            <StatCard label="Total Students" value={totals.totalStudents.toLocaleString("en-IN")} accent="cyan" />
            <StatCard label="Total Revenue" value={`Rs. ${totals.totalRevenue.toLocaleString("en-IN")}`} accent="emerald" />
            <StatCard label="Total Purchases" value={totals.totalPurchases.toString()} accent="rose" />
            <StatCard label="Total Batches" value={totals.totalBatches.toString()} accent="amber" />
            <StatCard label="Active Students" value={totals.activeStudents.toString()} accent="cyan" />
            <StatCard label="Active Courses" value={totals.activeCourses.toString()} accent="emerald" />
          </section>

          <section className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
            <AdminCard>
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-cyan-300">Revenue chart</p>
                  <h2 className="mt-1 text-2xl font-bold text-white">Recent paid orders</h2>
                </div>
                <Link href="/admin/payments" className="rounded-xl bg-white px-4 py-2 text-sm font-bold text-slate-950">
                  Payments
                </Link>
              </div>
              <div className="mt-6 flex h-64 items-end gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                {loading ? (
                  <div className="h-full w-full animate-pulse rounded-xl bg-white/[0.08]" />
                ) : purchases.filter((purchase) => purchase.status === "paid").length ? (
                  purchases
                    .filter((purchase) => purchase.status === "paid")
                    .slice(0, 12)
                    .reverse()
                    .map((purchase) => (
                      <div key={purchase.id} className="flex min-w-8 flex-1 flex-col items-center justify-end gap-2">
                        <div
                          className="w-full rounded-t-xl theme-gradient"
                          style={{ height: `${Math.max(12, (purchase.amount / maxRevenue) * 100)}%` }}
                        />
                      </div>
                    ))
                ) : (
                  <div className="grid h-full w-full place-items-center text-sm font-bold text-zinc-500">No paid revenue yet</div>
                )}
              </div>
            </AdminCard>

            <AdminCard>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-cyan-300">Batch statistics</p>
              <h2 className="mt-1 text-2xl font-bold text-white">Category mix</h2>
              <div className="mt-6 space-y-4">
                {categoryStats.length ? (
                  categoryStats.map(([category, count]) => (
                    <div key={category}>
                      <div className="flex justify-between text-sm font-bold text-zinc-200">
                        <span>{category}</span>
                        <span>{count}</span>
                      </div>
                      <div className="mt-2 h-3 rounded-full bg-white/[0.08]">
                        <div
                          className="h-3 rounded-full theme-gradient"
                          style={{ width: `${Math.max(8, (count / Math.max(batches.length, 1)) * 100)}%` }}
                        />
                      </div>
                    </div>
                  ))
                ) : (
                  <EmptyState title="No batch data" description="Create batches to see category statistics." />
                )}
              </div>
            </AdminCard>
          </section>

          <section className="grid gap-6 xl:grid-cols-2">
            <AdminCard>
              <div className="flex items-center gap-3">
                <span className="grid size-11 place-items-center rounded-2xl bg-white/[0.08] text-cyan-200"><CreditCard className="size-5" /></span>
                <h2 className="text-2xl font-bold text-white">Recent purchases</h2>
              </div>
              <div className="mt-5 space-y-3">
                {loading ? (
                  <TableSkeleton />
                ) : purchases.length ? (
                  purchases.slice(0, 6).map((purchase) => (
                    <div key={purchase.id} className="rounded-2xl border border-white/10 bg-white/[0.055] p-4">
                      <div className="flex items-center justify-between gap-4">
                        <p className="font-bold text-white">{purchase.batchTitle}</p>
                        <span className="rounded-full border border-white/10 bg-white/[0.08] px-3 py-1 text-xs font-bold uppercase text-zinc-300">
                          {purchase.status}
                        </span>
                      </div>
                      <p className="mt-1 text-sm font-medium text-zinc-400">
                        Rs. {Number(purchase.amount ?? 0).toLocaleString("en-IN")} | {formatAdminDate(purchase.createdAt)}
                      </p>
                    </div>
                  ))
                ) : (
                  <EmptyState title="No purchases yet" description="Checkout orders will appear here." />
                )}
              </div>
            </AdminCard>

            <AdminCard>
              <div className="flex items-center gap-3">
                <span className="grid size-11 place-items-center rounded-2xl bg-white/[0.08] text-violet-200"><Users className="size-5" /></span>
                <h2 className="text-2xl font-bold text-white">Recent students</h2>
              </div>
              <div className="mt-5 space-y-3">
                {loading ? (
                  <TableSkeleton />
                ) : students.length ? (
                  students.slice(0, 6).map((student) => (
                    <div key={student.uid} className="rounded-2xl border border-white/10 bg-white/[0.055] p-4">
                      <p className="font-bold text-white">{student.name || student.email}</p>
                      <p className="mt-1 text-sm font-medium text-zinc-400">
                        {student.email} | {student.purchasedBatches.length} purchases
                      </p>
                    </div>
                  ))
                ) : (
                  <EmptyState title="No students yet" description="Student accounts will appear after signup." />
                )}
              </div>
            </AdminCard>
          </section>

          <section className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
            <AdminCard>
              <div className="flex items-center gap-3">
                <span className="grid size-11 place-items-center rounded-2xl bg-white/[0.08] text-amber-200"><Bell className="size-5" /></span>
                <div>
                  <h2 className="text-2xl font-bold text-white">Inquiry notifications</h2>
                  <p className="text-sm text-zinc-400">Quick reminders for admin follow-up.</p>
                </div>
              </div>
              <div className="mt-5 space-y-3">
                {["Review new admission inquiries daily.", "Publish announcements after lecture uploads.", "Check failed or pending payments before calling students."].map((item) => (
                  <p key={item} className="rounded-2xl border border-white/10 bg-white/[0.055] p-4 text-sm font-medium text-zinc-300">{item}</p>
                ))}
              </div>
            </AdminCard>
            <AdminCard>
              <div className="flex items-center gap-3">
                <span className="grid size-11 place-items-center rounded-2xl bg-white/[0.08] text-cyan-200"><LineChart className="size-5" /></span>
                <div>
                  <h2 className="text-2xl font-bold text-white">Quick actions</h2>
                  <p className="text-sm text-zinc-400">Fast paths for common admin workflows.</p>
                </div>
              </div>
              <div className="mt-5 grid gap-3 sm:grid-cols-3">
                <Link href="/admin/create-batch" className="rounded-2xl border border-white/10 bg-white/[0.055] p-4 text-sm font-bold text-zinc-200 transition hover:bg-white/[0.09]"><Plus className="mb-3 size-5 text-cyan-200" />Create batch</Link>
                <Link href="/admin/students" className="rounded-2xl border border-white/10 bg-white/[0.055] p-4 text-sm font-bold text-zinc-200 transition hover:bg-white/[0.09]"><Users className="mb-3 size-5 text-violet-200" />Students</Link>
                <Link href="/admin/payments" className="rounded-2xl border border-white/10 bg-white/[0.055] p-4 text-sm font-bold text-zinc-200 transition hover:bg-white/[0.09]"><CreditCard className="mb-3 size-5 text-emerald-200" />Payments</Link>
              </div>
            </AdminCard>
          </section>
        </div>
      </AdminShell>
    </AdminGuard>
  );
}
