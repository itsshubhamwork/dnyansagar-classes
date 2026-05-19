"use client";

import { FormEvent, useEffect, useState } from "react";
import { ErrorMessage } from "@/components/ErrorMessage";
import { AdminGuard } from "@/components/admin/AdminGuard";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminCard, Field, TableSkeleton, buttonClass, inputClass } from "@/components/admin/AdminUi";
import { ExamCategory } from "@/data/batches";
import { useAuth } from "@/context/AuthContext";
import { AdminAnnouncement, createAnnouncement, formatAdminDate, getRecentAnnouncements } from "@/lib/admin";

const audiences: Array<"all" | ExamCategory> = ["all", "IIT JEE", "NEET", "MHT CET"];

export default function AdminAnnouncementsPage() {
  const { user } = useAuth();
  const [announcements, setAnnouncements] = useState<AdminAnnouncement[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    try {
      setAnnouncements(await getRecentAnnouncements());
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    const form = new FormData(event.currentTarget);

    try {
      await createAnnouncement({
        title: String(form.get("title") ?? ""),
        body: String(form.get("body") ?? ""),
        audience: String(form.get("audience") ?? "all") as "all" | ExamCategory,
        status: String(form.get("status") ?? "draft") as "draft" | "published",
        createdBy: user?.uid,
      });
      event.currentTarget.reset();
      await load();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Unable to create announcement.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminGuard>
      <AdminShell title="Announcements">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:px-8 xl:grid-cols-[0.85fr_1.15fr]">
          <AdminCard>
            <p className="text-xs font-black uppercase tracking-[0.18em] text-cyan-700">Announcements</p>
            <h2 className="mt-1 text-3xl font-black">Create update</h2>
            <ErrorMessage message={error} />
            <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
              <Field label="Title"><input name="title" className={inputClass} required /></Field>
              <Field label="Audience">
                <select name="audience" className={inputClass}>{audiences.map((item) => <option key={item}>{item}</option>)}</select>
              </Field>
              <Field label="Status">
                <select name="status" className={inputClass}><option>draft</option><option>published</option></select>
              </Field>
              <Field label="Body"><textarea name="body" className={inputClass} rows={7} required /></Field>
              <button disabled={saving} className={buttonClass}>{saving ? "Saving..." : "Save Announcement"}</button>
            </form>
          </AdminCard>

          <AdminCard>
            <h2 className="text-2xl font-black">Recent announcements</h2>
            <div className="mt-5 space-y-3">
              {loading ? <TableSkeleton /> : announcements.map((item) => (
                <article key={item.id} className="rounded-2xl bg-slate-50 p-4">
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <p className="font-black">{item.title}</p>
                    <span className="rounded-full bg-white px-3 py-1 text-xs font-black uppercase text-slate-600">{item.status}</span>
                  </div>
                  <p className="mt-2 text-sm font-semibold leading-6 text-slate-600">{item.body}</p>
                  <p className="mt-3 text-xs font-black uppercase tracking-[0.14em] text-slate-400">{item.audience} | {formatAdminDate(item.createdAt)}</p>
                </article>
              ))}
            </div>
          </AdminCard>
        </div>
      </AdminShell>
    </AdminGuard>
  );
}
