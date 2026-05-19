"use client";

import { useEffect, useMemo, useState } from "react";
import { AdminGuard } from "@/components/admin/AdminGuard";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminCard, StatCard, TableSkeleton, inputClass } from "@/components/admin/AdminUi";
import { EmptyState } from "@/components/edtech/EmptyState";
import { AdminPurchase, formatAdminDate } from "@/lib/admin";
import { purchaseService } from "@/lib/services/purchaseService";

export default function AdminPaymentsPage() {
  const [purchases, setPurchases] = useState<AdminPurchase[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    purchaseService.getAdminAll()
      .then(setPurchases)
      .catch(() => setPurchases([]))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const term = search.toLowerCase();
    return purchases.filter((purchase) =>
      [purchase.studentName, purchase.studentEmail, purchase.batchTitle, purchase.status, purchase.orderId].join(" ").toLowerCase().includes(term),
    );
  }, [purchases, search]);

  const paidRevenue = purchases
    .filter((purchase) => purchase.status === "paid")
    .reduce((sum, purchase) => sum + Number(purchase.amount ?? 0), 0);

  return (
    <AdminGuard>
      <AdminShell title="Payments">
        <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
          <section className="grid gap-4 md:grid-cols-3">
            <StatCard label="Paid revenue" value={`Rs. ${paidRevenue.toLocaleString("en-IN")}`} accent="emerald" />
            <StatCard label="Total orders" value={purchases.length.toString()} accent="cyan" />
            <StatCard label="Pending orders" value={purchases.filter((item) => item.status === "pending").length.toString()} accent="amber" />
          </section>

          <AdminCard>
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-xs font-black uppercase tracking-[0.18em] text-cyan-700">Payment history</p>
                <h2 className="mt-1 text-3xl font-black">Orders and statuses</h2>
              </div>
              <input className={`${inputClass} md:max-w-sm`} value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search orders" />
            </div>
          </AdminCard>

          <AdminCard>
            {loading ? (
              <TableSkeleton rows={8} />
            ) : filtered.length ? (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[900px] border-separate border-spacing-y-3">
                  <thead>
                    <tr className="text-left text-xs font-black uppercase tracking-[0.16em] text-slate-400">
                      <th className="px-4">Order</th>
                      <th className="px-4">Student</th>
                      <th className="px-4">Batch purchased</th>
                      <th className="px-4">Amount</th>
                      <th className="px-4">Status</th>
                      <th className="px-4">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((purchase) => (
                      <tr key={purchase.id} className="bg-slate-50">
                        <td className="rounded-l-2xl px-4 py-4 text-sm font-black">{purchase.orderId ?? purchase.id}</td>
                        <td className="px-4 py-4 text-sm font-semibold text-slate-600">{purchase.studentName || purchase.studentEmail || purchase.userId}</td>
                        <td className="px-4 py-4 text-sm font-bold text-slate-700">{purchase.batchTitle}</td>
                        <td className="px-4 py-4 text-sm font-black">Rs. {Number(purchase.amount ?? 0).toLocaleString("en-IN")}</td>
                        <td className="px-4 py-4">
                          <span className="rounded-full bg-white px-3 py-1 text-xs font-black uppercase text-slate-600">{purchase.status}</span>
                        </td>
                        <td className="rounded-r-2xl px-4 py-4 text-sm font-semibold text-slate-500">{formatAdminDate(purchase.createdAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <EmptyState title="No payments found" description="Payment records are loaded from the Firestore purchases collection." />
            )}
          </AdminCard>
        </div>
      </AdminShell>
    </AdminGuard>
  );
}
