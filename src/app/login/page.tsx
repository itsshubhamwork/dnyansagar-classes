"use client";

import { FirebaseError } from "firebase/app";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useState } from "react";
import { AuthLayout } from "@/components/AuthLayout";
import { ErrorMessage } from "@/components/ErrorMessage";
import { useRedirectIfAuthenticated } from "@/hooks/useAuthGuard";

function getAuthErrorMessage(error: unknown) {
  if (error instanceof FirebaseError) {
    if (error.code === "auth/invalid-credential") {
      return "The email or password is incorrect.";
    }

    if (error.code === "auth/too-many-requests") {
      return "Too many attempts. Please wait a moment and try again.";
    }
  }

  return "Could not sign in. Please check your details and try again.";
}

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next") || "/dashboard";
  const { logIn, loading } = useRedirectIfAuthenticated();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      await logIn(email, password);
      router.replace(next);
    } catch (authError) {
      setError(getAuthErrorMessage(authError));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout
      eyebrow="Student login"
      title="Resume your learning sprint in a few seconds."
      description="Access batches, tests, notes, and teacher support from your Dnyansagar dashboard."
      footerText="New to Dnyansagar?"
      footerHref="/signup"
      footerLabel="Create an account"
    >
      <div className="mb-7">
        <p className="text-sm font-black uppercase tracking-[0.2em] text-orange-500">
          Welcome back
        </p>
        <h2 className="mt-3 text-3xl font-black tracking-tight">
          Login to dashboard
        </h2>
        <p className="mt-2 text-sm font-semibold leading-6 text-slate-500">
          Use the email and password created during admission.
        </p>
      </div>

      <form className="space-y-5" onSubmit={handleSubmit}>
        <ErrorMessage message={error} />

        <label className="block">
          <span className="text-sm font-black text-slate-700">Email</span>
          <input
            className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-base font-semibold outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-100"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="student@example.com"
            required
          />
        </label>

        <label className="block">
          <span className="text-sm font-black text-slate-700">Password</span>
          <input
            className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-base font-semibold outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-100"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="At least 6 characters"
            required
          />
        </label>

        <button
          type="submit"
          disabled={submitting || loading}
          className="w-full rounded-2xl bg-indigo-700 px-5 py-4 text-base font-black text-white shadow-lg shadow-indigo-700/25 transition hover:bg-indigo-800 disabled:cursor-not-allowed disabled:bg-slate-400"
        >
          {submitting ? "Signing in..." : "Login"}
        </button>
      </form>

      <Link
        href="/"
        className="mt-5 block text-center text-sm font-black text-slate-500 transition hover:text-indigo-700"
      >
        Back to home
      </Link>
    </AuthLayout>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<main className="grid min-h-screen place-items-center bg-slate-950 text-white">Loading login...</main>}>
      <LoginContent />
    </Suspense>
  );
}
