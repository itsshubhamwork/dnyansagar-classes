"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { Eye, Grid3X3, List, Pencil, Plus, Search, Trash2, Users } from "lucide-react";
import { AdminGuard } from "@/components/admin/AdminGuard";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminCard, TableSkeleton, buttonClass } from "@/components/admin/AdminUi";
import { EmptyState } from "@/components/edtech/EmptyState";
import { AdminBatch, formatAdminDate } from "@/lib/admin";
import { batchService } from "@/lib/services/batchService";
import { optimizeCloudinaryUrl } from "@/lib/media";

export default function AdminBatchesPage() {
  const [batches, setBatches] = useState<AdminBatch[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | AdminBatch["status"]>("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [sortBy, setSortBy] = useState<"latest" | "students" | "revenue">("latest");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [page, setPage] = useState(1);
  const pageSize = 9;
  const analytics = useMemo(() => {
    const published = batches.filter((batch) => batch.status === "published").length;
    const students = batches.reduce((total, batch) => total + Number(batch.enrolledCount ?? 0), 0);
    const revenuePotential = batches.reduce((total, batch) => total + Number(batch.discountedPrice || batch.price || 0) * Number(batch.enrolledCount ?? 0), 0);
    return { total: batches.length, published, students, revenuePotential };
  }, [batches]);
  const categories = useMemo(() => Array.from(new Set(batches.map((batch) => batch.category))).filter(Boolean), [batches]);
  const filteredBatches = useMemo(() => {
    const query = search.trim().toLowerCase();
    return batches
      .filter((batch) => {
        const matchesSearch = !query || `${batch.title} ${batch.category} ${batch.type}`.toLowerCase().includes(query);
        const matchesStatus = statusFilter === "all" || batch.status === statusFilter;
        const matchesCategory = categoryFilter === "all" || batch.category === categoryFilter;
        return matchesSearch && matchesStatus && matchesCategory;
      })
      .sort((a, b) => {
        if (sortBy === "students") return Number(b.enrolledCount ?? 0) - Number(a.enrolledCount ?? 0);
        if (sortBy === "revenue") {
          return Number(b.discountedPrice || b.price || 0) * Number(b.enrolledCount ?? 0) - Number(a.discountedPrice || a.price || 0) * Number(a.enrolledCount ?? 0);
        }
        return (b.createdAt?.toMillis() ?? 0) - (a.createdAt?.toMillis() ?? 0);
      });
  }, [batches, categoryFilter, search, sortBy, statusFilter]);
  const totalPages = Math.max(1, Math.ceil(filteredBatches.length / pageSize));
  const visibleBatches = filteredBatches.slice((page - 1) * pageSize, page * pageSize);

  useEffect(() => {
    setPage(1);
  }, [categoryFilter, search, sortBy, statusFilter, view]);

  async function loadBatches() {
    setLoading(true);
    try {
      setBatches(await batchService.getAdminAll());
    } catch {
      setBatches([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadBatches();
  }, []);

  async function togglePublish(batch: AdminBatch) {
    setBusyId(batch.id);
    try {
      await batchService.setPublishState(batch.id, batch.status !== "published");
      await loadBatches();
    } finally {
      setBusyId("");
    }
  }

  async function removeBatch(batch: AdminBatch) {
    if (!confirm(`Delete "${batch.title}" and its modules/lectures?`)) return;
    setBusyId(batch.id);
    try {
      await batchService.delete(batch.id);
      await loadBatches();
    } finally {
      setBusyId("");
    }
  }

  return (
    <AdminGuard>
      <AdminShell title="Batches">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-cyan-300">Batch management</p>
              <h2 className="mt-1 text-3xl font-bold text-white">Courses, publishing and enrollment</h2>
            </div>
            <Link href="/admin/create-batch" className={buttonClass}><Plus className="mr-2 size-4" /> Create Batch</Link>
          </div>

          <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <AdminMetric label="Total batches" value={String(analytics.total)} />
            <AdminMetric label="Published" value={String(analytics.published)} />
            <AdminMetric label="Students" value={String(analytics.students)} />
            <AdminMetric label="Revenue potential" value={`Rs. ${analytics.revenuePotential.toLocaleString("en-IN")}`} />
          </div>

          <AdminCard className="mb-6 p-4">
            <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_180px_180px_160px_auto]">
              <label className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.07] px-4 py-3">
                <Search className="size-4 text-zinc-500" />
                <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search batches" className="w-full bg-transparent text-sm font-semibold text-white outline-none placeholder:text-zinc-500" />
              </label>
              <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value as typeof statusFilter)} className="rounded-2xl border border-white/10 bg-[#0b1020] px-4 py-3 text-sm font-semibold text-white outline-none">
                <option value="all">All status</option>
                <option value="published">Published</option>
                <option value="draft">Draft</option>
                <option value="archived">Archived</option>
              </select>
              <select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)} className="rounded-2xl border border-white/10 bg-[#0b1020] px-4 py-3 text-sm font-semibold text-white outline-none">
                <option value="all">All categories</option>
                {categories.map((category) => <option key={category} value={category}>{category}</option>)}
              </select>
              <select value={sortBy} onChange={(event) => setSortBy(event.target.value as typeof sortBy)} className="rounded-2xl border border-white/10 bg-[#0b1020] px-4 py-3 text-sm font-semibold text-white outline-none">
                <option value="latest">Latest</option>
                <option value="students">Students</option>
                <option value="revenue">Revenue</option>
              </select>
              <div className="flex rounded-2xl border border-white/10 bg-white/[0.07] p-1">
                <button type="button" onClick={() => setView("grid")} className={`grid size-10 place-items-center rounded-xl ${view === "grid" ? "bg-white text-slate-950" : "text-zinc-400"}`}><Grid3X3 className="size-4" /></button>
                <button type="button" onClick={() => setView("list")} className={`grid size-10 place-items-center rounded-xl ${view === "list" ? "bg-white text-slate-950" : "text-zinc-400"}`}><List className="size-4" /></button>
              </div>
            </div>
          </AdminCard>

          <AdminCard className="p-4 sm:p-5">
            {loading ? (
              <TableSkeleton rows={6} />
            ) : visibleBatches.length ? (
              <div className={view === "grid" ? "grid gap-4 md:grid-cols-2 xl:grid-cols-3" : "grid gap-3"}>
                {visibleBatches.map((batch) => (
                  <article key={batch.id} className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.045] shadow-xl shadow-black/10 transition hover:-translate-y-1 hover:border-cyan-300/30">
                    <div className={`relative bg-slate-950 ${view === "grid" ? "h-40" : "h-36 sm:h-44"}`}>
                      {batch.thumbnailUrl ? <Image src={optimizeCloudinaryUrl(batch.thumbnailUrl)} alt={batch.title} fill sizes="(min-width: 1280px) 30vw, (min-width: 768px) 50vw, 100vw" className="object-cover opacity-85" /> : null}
                      <div className="absolute inset-0 bg-gradient-to-t from-[#070b14] via-transparent to-transparent" />
                      <span className={`absolute left-4 top-4 rounded-full border px-3 py-1 text-xs font-bold uppercase ${batch.status === "published" ? "border-emerald-300/25 bg-emerald-400/10 text-emerald-100" : "border-amber-300/25 bg-amber-400/10 text-amber-100"}`}>
                        {batch.status}
                      </span>
                    </div>
                    <div className="p-5">
                      <div className="flex items-start justify-between gap-4">
                        <div className="min-w-0">
                          <h3 className="line-clamp-2 text-xl font-bold text-white">{batch.title}</h3>
                          <p className="mt-2 text-sm font-medium text-zinc-400">{batch.category} | {batch.type}</p>
                        </div>
                        <p className="shrink-0 rounded-2xl border border-white/10 bg-white/[0.07] px-3 py-2 text-sm font-bold text-cyan-100">
                          Rs. {(batch.discountedPrice || batch.price || 0).toLocaleString("en-IN")}
                        </p>
                      </div>
                      <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
                        <div className="rounded-2xl border border-white/10 bg-white/[0.055] p-3">
                          <p className="text-xs font-bold uppercase tracking-wide text-zinc-500">Students</p>
                          <p className="mt-1 flex items-center gap-2 font-bold text-white"><Users className="size-4 text-cyan-200" /> {batch.enrolledCount ?? 0}</p>
                        </div>
                        <div className="rounded-2xl border border-white/10 bg-white/[0.055] p-3">
                          <p className="text-xs font-bold uppercase tracking-wide text-zinc-500">Created</p>
                          <p className="mt-1 truncate font-bold text-white">{formatAdminDate(batch.createdAt)}</p>
                        </div>
                      </div>
                      <div className="mt-5 flex flex-wrap gap-2">
                        <Link href={`/batch/${batch.id}`} className="inline-flex items-center gap-1 rounded-xl border border-white/10 bg-white/[0.06] px-3 py-2 text-xs font-bold text-zinc-200 transition hover:bg-white/[0.1]"><Eye className="size-3.5" /> View</Link>
                        <Link href={`/admin/batches/${batch.id}`} className="inline-flex items-center gap-1 rounded-xl border border-white/10 bg-white px-3 py-2 text-xs font-bold text-slate-950"><Pencil className="size-3.5" /> Edit</Link>
                        <button disabled={busyId === batch.id} onClick={() => togglePublish(batch)} className="rounded-xl bg-cyan-500/20 px-3 py-2 text-xs font-bold text-cyan-100 disabled:opacity-50">
                          {batch.status === "published" ? "Unpublish" : "Publish"}
                        </button>
                        <button disabled={busyId === batch.id} onClick={() => removeBatch(batch)} className="inline-flex items-center gap-1 rounded-xl bg-rose-500/20 px-3 py-2 text-xs font-bold text-rose-100 disabled:opacity-50">
                          <Trash2 className="size-3.5" /> Delete
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <EmptyState title="No batches yet" description="Create a batch with images, syllabus, modules and lectures." action={<Link href="/admin/create-batch" className={buttonClass}>Create Batch</Link>} />
            )}
            {!loading && filteredBatches.length > pageSize ? (
              <div className="mt-6 flex flex-col gap-3 border-t border-white/10 pt-5 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm font-medium text-zinc-400">Showing {(page - 1) * pageSize + 1}-{Math.min(page * pageSize, filteredBatches.length)} of {filteredBatches.length}</p>
                <div className="flex gap-2">
                  <button type="button" disabled={page === 1} onClick={() => setPage((value) => Math.max(1, value - 1))} className="rounded-xl border border-white/10 bg-white/[0.07] px-4 py-2 text-sm font-bold text-white disabled:opacity-40">Previous</button>
                  <button type="button" disabled={page === totalPages} onClick={() => setPage((value) => Math.min(totalPages, value + 1))} className="rounded-xl border border-white/10 bg-white/[0.07] px-4 py-2 text-sm font-bold text-white disabled:opacity-40">Next</button>
                </div>
              </div>
            ) : null}
          </AdminCard>
        </div>
      </AdminShell>
    </AdminGuard>
  );
}

function AdminMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.055] p-5 shadow-xl shadow-black/20 backdrop-blur-2xl">
      <p className="text-xs font-bold uppercase tracking-[0.16em] text-zinc-500">{label}</p>
      <p className="mt-3 text-2xl font-bold text-white">{value}</p>
    </div>
  );
}
