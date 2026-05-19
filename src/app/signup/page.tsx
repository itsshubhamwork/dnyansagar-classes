"use client";

import { FirebaseError } from "firebase/app";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { AuthLayout } from "@/components/AuthLayout";
import { ErrorMessage } from "@/components/ErrorMessage";
import { useRedirectIfAuthenticated } from "@/hooks/useAuthGuard";

function getSignUpErrorMessage(error: unknown) {
  if (error instanceof FirebaseError) {
    if (error.code === "auth/email-already-in-use") {
      return "This email already has an account. Please login instead.";
    }

    if (error.code === "auth/weak-password") {
      return "Please use a password with at least 6 characters.";
    }
  }

  return "Could not create your account. Please try again.";
}

export default function SignUpPage() {
  const router = useRouter();
  const { signUp, loading } = useRedirectIfAuthenticated();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      await signUp({ name, phone, email, password });
      router.replace("/dashboard");
    } catch (authError) {
      setError(getSignUpErrorMessage(authError));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout
      eyebrow="Admissions open"
      title="Create your student account and start tracking progress."
      description="Your account stores batch access, contact details, and learning progress securely with Firebase."
      footerText="Already registered?"
      footerHref="/login"
      footerLabel="Login here"
    >
      <div className="mb-7">
        <p className="text-sm font-black uppercase tracking-[0.2em] text-orange-500">
          Get started
        </p>
        <h2 className="mt-3 text-3xl font-black tracking-tight">
          Create account
        </h2>
        <p className="mt-2 text-sm font-semibold leading-6 text-slate-500">
          Join Dnyansagar Classes and unlock your student dashboard.
        </p>
      </div>

      <form className="space-y-4" onSubmit={handleSubmit}>
        <ErrorMessage message={error} />

        <label className="block">
          <span className="text-sm font-black text-slate-700">Full name</span>
          <input
            className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-base font-semibold outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-100"
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Aarav Sharma"
            required
          />
        </label>

        <label className="block">
          <span className="text-sm font-black text-slate-700">Phone</span>
          <input
            className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-base font-semibold outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-100"
            type="tel"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            placeholder="+91 98765 43210"
            required
          />
        </label>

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
            minLength={6}
            required
          />
        </label>

        <button
          type="submit"
          disabled={submitting || loading}
          className="w-full rounded-2xl bg-indigo-700 px-5 py-4 text-base font-black text-white shadow-lg shadow-indigo-700/25 transition hover:bg-indigo-800 disabled:cursor-not-allowed disabled:bg-slate-400"
        >
          {submitting ? "Creating account..." : "Sign up"}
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
