"use client";

import { useEffect, useMemo, useState } from "react";
import { AdminGuard } from "@/components/admin/AdminGuard";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminCard, StatCard, TableSkeleton, buttonClass, inputClass } from "@/components/admin/AdminUi";
import { EmptyState } from "@/components/edtech/EmptyState";
import { AdminInquiry, formatAdminDate } from "@/lib/admin";
import { inquiryService } from "@/lib/services/inquiryService";

export default function AdminInquiriesPage() {
  const [inquiries, setInquiries] = useState<AdminInquiry[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState("");
  const [error, setError] = useState("");

  async function loadInquiries() {
    setLoading(true);
    setError("");
    try {
      setInquiries(await inquiryService.getAdminAll());
    } catch (loadError) {
      console.error("Unable to load inquiries", loadError);
      setInquiries([]);
      setError("Unable to load inquiries from Firestore.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadInquiries();
  }, []);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return inquiries;

    return inquiries.filter((inquiry) =>
      [
        inquiry.name,
        inquiry.phone,
        inquiry.email,
        inquiry.courseInterest,
        inquiry.message,
        inquiry.status,
      ]
        .join(" ")
        .toLowerCase()
        .includes(term),
    );
  }, [inquiries, search]);

  const openCount = inquiries.filter((inquiry) => inquiry.status !== "resolved").length;
  const resolvedCount = inquiries.filter((inquiry) => inquiry.status === "resolved").length;

  async function markResolved(inquiryId: string) {
    setActionId(inquiryId);
    setError("");
    try {
      await inquiryService.markResolved(inquiryId);
      setInquiries((current) =>
        current.map((inquiry) =>
          inquiry.id === inquiryId ? { ...inquiry, status: "resolved" } : inquiry,
        ),
      );
    } catch (resolveError) {
      console.error("Unable to resolve inquiry", resolveError);
      setError("Unable to mark inquiry as resolved.");
    } finally {
      setActionId("");
    }
  }

  async function removeInquiry(inquiryId: string) {
    const confirmed = window.confirm("Delete this inquiry permanently?");
    if (!confirmed) return;

    setActionId(inquiryId);
    setError("");
    try {
      await inquiryService.delete(inquiryId);
      setInquiries((current) => current.filter((inquiry) => inquiry.id !== inquiryId));
    } catch (deleteError) {
      console.error("Unable to delete inquiry", deleteError);
      setError("Unable to delete inquiry.");
    } finally {
      setActionId("");
    }
  }

  return (
    <AdminGuard>
      <AdminShell title="Inquiries">
        <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
          <section className="grid gap-4 md:grid-cols-3">
            <StatCard label="Total inquiries" value={inquiries.length.toString()} accent="cyan" />
            <StatCard label="Open follow-ups" value={openCount.toString()} accent="amber" />
            <StatCard label="Resolved" value={resolvedCount.toString()} accent="emerald" />
          </section>

          <AdminCard>
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <p className="text-xs font-black uppercase tracking-[0.18em] text-cyan-700">Admissions inquiries</p>
                <h2 className="mt-1 text-3xl font-black">Student messages and course interests</h2>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row">
                <input
                  className={`${inputClass} lg:w-80`}
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search name, phone, course"
                />
                <button type="button" onClick={loadInquiries} className={buttonClass} disabled={loading}>
                  Refresh
                </button>
              </div>
            </div>
            {error ? (
              <div className="mt-5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-black text-rose-800">
                {error}
              </div>
            ) : null}
          </AdminCard>

          <AdminCard className="hidden lg:block">
            {loading ? (
              <TableSkeleton rows={8} />
            ) : filtered.length ? (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[1040px] border-separate border-spacing-y-3">
                  <thead>
                    <tr className="text-left text-xs font-black uppercase tracking-[0.16em] text-slate-400">
                      <th className="px-4">Student</th>
                      <th className="px-4">Contact</th>
                      <th className="px-4">Course</th>
                      <th className="px-4">Message</th>
                      <th className="px-4">Date</th>
                      <th className="px-4">Status</th>
                      <th className="px-4">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((inquiry) => (
                      <tr key={inquiry.id} className="bg-slate-50 align-top">
                        <td className="rounded-l-2xl px-4 py-4">
                          <p className="font-black text-slate-950">{inquiry.name}</p>
                          <p className="mt-1 text-xs font-bold text-slate-500">{inquiry.id}</p>
                        </td>
                        <td className="px-4 py-4 text-sm font-semibold text-slate-600">
                          <p>{inquiry.phone}</p>
                          <p className="mt-1">{inquiry.email}</p>
                        </td>
                        <td className="px-4 py-4">
                          <span className="rounded-full bg-white px-3 py-1 text-xs font-black uppercase text-cyan-700 shadow-sm">
                            {inquiry.courseInterest}
                          </span>
                        </td>
                        <td className="max-w-sm px-4 py-4 text-sm font-semibold leading-6 text-slate-600">
                          {inquiry.message}
                        </td>
                        <td className="px-4 py-4 text-sm font-semibold text-slate-500">{formatAdminDate(inquiry.createdAt)}</td>
                        <td className="px-4 py-4">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-black uppercase ${
                              inquiry.status === "resolved"
                                ? "bg-emerald-100 text-emerald-700"
                                : "bg-amber-100 text-amber-700"
                            }`}
                          >
                            {inquiry.status ?? "open"}
                          </span>
                        </td>
                        <td className="rounded-r-2xl px-4 py-4">
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() => markResolved(inquiry.id)}
                              disabled={actionId === inquiry.id || inquiry.status === "resolved"}
                              className="rounded-xl bg-emerald-600 px-3 py-2 text-xs font-black text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-slate-300"
                            >
                              Resolve
                            </button>
                            <button
                              type="button"
                              onClick={() => removeInquiry(inquiry.id)}
                              disabled={actionId === inquiry.id}
                              className="rounded-xl bg-rose-600 px-3 py-2 text-xs font-black text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:bg-slate-300"
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <EmptyState title="No inquiries found" description="New contact form submissions will appear here from the Firestore inquiries collection." />
            )}
          </AdminCard>

          <section className="space-y-4 lg:hidden">
            {loading ? (
              <TableSkeleton rows={5} />
            ) : filtered.length ? (
              filtered.map((inquiry) => (
                <AdminCard key={inquiry.id}>
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-lg font-black text-slate-950">{inquiry.name}</p>
                      <p className="mt-1 text-sm font-bold text-slate-500">{formatAdminDate(inquiry.createdAt)}</p>
                    </div>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-black uppercase ${
                        inquiry.status === "resolved"
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-amber-100 text-amber-700"
                      }`}
                    >
                      {inquiry.status ?? "open"}
                    </span>
                  </div>
                  <div className="mt-4 grid gap-3 text-sm font-semibold text-slate-600">
                    <p>{inquiry.phone}</p>
                    <p>{inquiry.email}</p>
                    <p className="font-black text-cyan-700">{inquiry.courseInterest}</p>
                    <p className="leading-6">{inquiry.message}</p>
                  </div>
                  <div className="mt-5 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => markResolved(inquiry.id)}
                      disabled={actionId === inquiry.id || inquiry.status === "resolved"}
                      className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-black text-white disabled:cursor-not-allowed disabled:bg-slate-300"
                    >
                      Mark resolved
                    </button>
                    <button
                      type="button"
                      onClick={() => removeInquiry(inquiry.id)}
                      disabled={actionId === inquiry.id}
                      className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-black text-white disabled:cursor-not-allowed disabled:bg-slate-300"
                    >
                      Delete
                    </button>
                  </div>
                </AdminCard>
              ))
            ) : (
              <EmptyState title="No inquiries found" description="New contact form submissions will appear here from the Firestore inquiries collection." />
            )}
          </section>
        </div>
      </AdminShell>
    </AdminGuard>
  );
}
