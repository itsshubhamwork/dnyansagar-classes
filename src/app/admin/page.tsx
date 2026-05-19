"use client";

import { FirebaseError } from "firebase/app";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useEffect, useState } from "react";
import { ErrorMessage } from "@/components/ErrorMessage";
import { buttonClass, inputClass } from "@/components/admin/AdminUi";
import { useAuth } from "@/context/AuthContext";
import { isAdminUser } from "@/lib/admin";
import { auth } from "@/lib/firebase";

function getMessage(error: unknown) {
  if (error instanceof FirebaseError && error.code === "auth/invalid-credential") {
    return "Invalid admin email or password.";
  }

  return error instanceof Error ? error.message : "Something went wrong.";
}

function AdminLogin() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next") || "/admin/dashboard";
  const { user, profile, loading, logIn } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (loading || !user) return;
    const hasRole = profile?.role === "admin";
    if (hasRole) router.replace(next);
  }, [loading, next, profile?.role, router, user]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      await logIn(email, password);
      const uid = auth.currentUser?.uid;
      const admin = uid ? await isAdminUser(uid) : false;
      if (!admin) throw new Error("This account does not have admin access.");
      router.replace(next);
    } catch (loginError) {
      setError(getMessage(loginError));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f7f9fc] px-4 py-8 text-slate-950 sm:px-6">
      <div className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-6xl items-center gap-10 lg:grid-cols-[1fr_420px]">
        <section className="animate-fade-up">
          <Link href="/" className="inline-flex items-center gap-3">
            <span className="grid size-12 place-items-center rounded-2xl bg-slate-950 text-lg font-black text-white shadow-xl">
              DS
            </span>
            <span>
              <span className="block text-xl font-black leading-5">Dnyansagar Classes</span>
              <span className="block text-xs font-black uppercase tracking-[0.2em] text-cyan-700">
                Admin Panel
              </span>
            </span>
          </Link>
          <p className="mt-16 text-sm font-black uppercase tracking-[0.24em] text-cyan-700">
            Firebase secured console
          </p>
          <h1 className="mt-5 max-w-2xl text-5xl font-black leading-tight tracking-tight md:text-7xl">
            Run batches, lectures, students and revenue from one calm cockpit.
          </h1>
          <p className="mt-6 max-w-xl text-base font-semibold leading-7 text-slate-600">
            Access is granted only after Firebase Authentication and Firestore role validation from the
            `users` collection.
          </p>
        </section>

        <form className="rounded-2xl border border-white/70 bg-white/80 p-7 shadow-2xl shadow-slate-200 backdrop-blur-xl" onSubmit={handleSubmit}>
          <p className="text-sm font-black uppercase tracking-[0.2em] text-cyan-700">Secure access</p>
          <h2 className="mt-3 text-3xl font-black">Admin login</h2>
          <div className="mt-7 space-y-5">
            <ErrorMessage message={error} />
            <input className={inputClass} type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="admin@dnyansagar.com" required />
            <input className={inputClass} type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Password" required />
            <button disabled={submitting || loading} className={`${buttonClass} w-full`}>
              {submitting ? "Verifying..." : "Login"}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}

export default function AdminPage() {
  return (
    <Suspense>
      <AdminLogin />
    </Suspense>
  );
}
