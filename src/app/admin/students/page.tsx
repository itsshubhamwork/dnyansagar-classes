"use client";

import { useEffect, useMemo, useState } from "react";
import { AdminGuard } from "@/components/admin/AdminGuard";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminCard, TableSkeleton, inputClass } from "@/components/admin/AdminUi";
import { EmptyState } from "@/components/edtech/EmptyState";
import { AdminStudent, formatAdminDate } from "@/lib/admin";
import { studentService } from "@/lib/services/studentService";

export default function AdminStudentsPage() {
  const [students, setStudents] = useState<AdminStudent[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    studentService.getRegisteredStudents()
      .then(setStudents)
      .catch(() => setStudents([]))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const term = search.toLowerCase();
    return students.filter((student) =>
      [student.name, student.email, student.phone, ...student.purchasedBatches].join(" ").toLowerCase().includes(term),
    );
  }, [search, students]);

  return (
    <AdminGuard>
      <AdminShell title="Students">
        <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
          <AdminCard>
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-xs font-black uppercase tracking-[0.18em] text-cyan-700">Student management</p>
                <h2 className="mt-1 text-3xl font-black">Students and purchased batches</h2>
              </div>
              <input className={`${inputClass} md:max-w-sm`} value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search students" />
            </div>
          </AdminCard>

          <AdminCard>
            {loading ? (
              <TableSkeleton rows={7} />
            ) : filtered.length ? (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] border-separate border-spacing-y-3">
                  <thead>
                    <tr className="text-left text-xs font-black uppercase tracking-[0.16em] text-slate-400">
                      <th className="px-4">Student</th>
                      <th className="px-4">Email</th>
                      <th className="px-4">Purchased batches</th>
                      <th className="px-4">Join date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((student) => (
                      <tr key={student.uid} className="bg-slate-50">
                        <td className="rounded-l-2xl px-4 py-4 font-black">{student.name || "Unnamed student"}</td>
                        <td className="px-4 py-4 text-sm font-semibold text-slate-600">{student.email}</td>
                        <td className="px-4 py-4 text-sm font-bold text-slate-600">
                          {student.purchasedBatches.length ? student.purchasedBatches.join(", ") : "No purchases"}
                        </td>
                        <td className="rounded-r-2xl px-4 py-4 text-sm font-semibold text-slate-500">{formatAdminDate(student.joinDate)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <EmptyState title="No students found" description="Students will appear here after signup, with paid purchases grouped by account." />
            )}
          </AdminCard>
        </div>
      </AdminShell>
    </AdminGuard>
  );
}
