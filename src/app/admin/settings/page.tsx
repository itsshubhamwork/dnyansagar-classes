"use client";

import { AdminGuard } from "@/components/admin/AdminGuard";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminCard } from "@/components/admin/AdminUi";
import { useAuth } from "@/context/AuthContext";

const collections = ["users", "batches/{batchId}/modules", "batches/{batchId}/lectures", "purchases", "progress", "announcements"];
const batchMediaFields = ["thumbnailUrl", "bannerUrl"];

export default function AdminSettingsPage() {
  const { profile, user } = useAuth();

  return (
    <AdminGuard>
      <AdminShell title="Settings">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:px-8 xl:grid-cols-2">
          <AdminCard>
            <p className="text-xs font-black uppercase tracking-[0.18em] text-cyan-700">Security</p>
            <h2 className="mt-1 text-3xl font-black">Admin access</h2>
            <div className="mt-6 space-y-3 rounded-2xl bg-slate-50 p-4 text-sm font-bold text-slate-600">
              <p>Signed in as: {user?.email}</p>
              <p>Firestore role: {profile?.role}</p>
              <p>Admin routes are protected by Firebase Auth and `users/{user?.uid}.role` validation.</p>
            </div>
          </AdminCard>

          <AdminCard>
            <p className="text-xs font-black uppercase tracking-[0.18em] text-cyan-700">Firestore structure</p>
            <h2 className="mt-1 text-3xl font-black">Collections</h2>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {collections.map((collection) => (
                <div key={collection} className="rounded-2xl bg-slate-50 p-4 font-black text-slate-700">{collection}</div>
              ))}
            </div>
          </AdminCard>

          <AdminCard className="xl:col-span-2">
            <p className="text-xs font-black uppercase tracking-[0.18em] text-cyan-700">Media</p>
            <h2 className="mt-1 text-3xl font-black">Direct URL fields</h2>
            <div className="mt-6 grid gap-3 md:grid-cols-3">
              {batchMediaFields.map((field) => (
                <div key={field} className="rounded-2xl bg-slate-50 p-4 font-black text-slate-700">{field}</div>
              ))}
            </div>
          </AdminCard>
        </div>
      </AdminShell>
    </AdminGuard>
  );
}
