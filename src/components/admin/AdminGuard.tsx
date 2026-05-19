"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ReactNode, useEffect, useState } from "react";
import { ErrorMessage } from "@/components/ErrorMessage";
import { useAuth } from "@/context/AuthContext";
import { isAdminUser } from "@/lib/admin";

export function AdminGuard({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, profile, loading } = useAuth();
  const [checkingRole, setCheckingRole] = useState(true);
  const [allowed, setAllowed] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;

    async function checkAccess() {
      setError("");

      if (loading) return;

      if (!user) {
        setCheckingRole(false);
        setAllowed(false);
        router.replace(`/admin?next=${encodeURIComponent(pathname)}`);
        return;
      }

      try {
        const hasAdminRole = profile?.role === "admin" || (await isAdminUser(user.uid));
        if (!alive) return;
        setAllowed(hasAdminRole);
        if (!hasAdminRole) router.replace("/dashboard");
      } catch (roleError) {
        if (!alive) return;
        setError(roleError instanceof Error ? roleError.message : "Unable to verify admin access.");
        setAllowed(false);
      } finally {
        if (alive) setCheckingRole(false);
      }
    }

    checkAccess();

    return () => {
      alive = false;
    };
  }, [loading, pathname, profile?.role, router, user]);

  if (loading || checkingRole) {
    return (
      <main className="grid min-h-screen place-items-center bg-[#f7f9fc] text-slate-950">
        <div className="rounded-2xl border border-white/70 bg-white/80 px-6 py-5 shadow-xl backdrop-blur">
          <div className="mx-auto size-10 animate-spin rounded-full border-4 border-slate-200 border-t-cyan-500" />
          <p className="mt-4 text-sm font-bold text-slate-500">Verifying admin access</p>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="grid min-h-screen place-items-center bg-[#f7f9fc] px-4">
        <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
          <ErrorMessage message={error} />
          <Link href="/admin" className="mt-5 inline-flex rounded-xl bg-slate-950 px-5 py-3 text-sm font-black text-white">
            Back to admin login
          </Link>
        </div>
      </main>
    );
  }

  if (!allowed) return null;

  return <>{children}</>;
}
