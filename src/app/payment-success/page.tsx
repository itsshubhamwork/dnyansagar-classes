"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { Navbar } from "@/components/Navbar";
import { useAuth } from "@/context/AuthContext";
import { PurchaseOrder, confirmPurchase, getPurchaseById } from "@/lib/edtech";

function PaymentSuccessContent() {
  const params = useSearchParams();
  const purchaseId = params.get("purchaseId");
  const { user, loading } = useAuth();
  const [purchase, setPurchase] = useState<PurchaseOrder | null>(null);
  const [status, setStatus] = useState("Confirming payment...");

  useEffect(() => {
    if (loading) return;
    if (!user) {
      setStatus("Login required to confirm payment.");
      return;
    }
    if (!purchaseId) {
      setStatus("Missing purchase id.");
      return;
    }

    getPurchaseById(purchaseId)
      .then(async (item) => {
        if (!item || item.userId !== user.uid) {
          throw new Error("Purchase does not belong to this account.");
        }

        if (item.status !== "paid") await confirmPurchase(purchaseId);
        return getPurchaseById(purchaseId);
      })
      .then((item) => {
        setPurchase(item);
        setStatus("Payment successful. Batch unlocked.");
      })
      .catch(() => setStatus("Payment could not be confirmed. Please contact support."));
  }, [loading, purchaseId, user]);

  return (
    <main className="min-h-screen bg-[#f7fbff] text-slate-950">
      <Navbar />
      <section className="mx-auto max-w-3xl px-4 py-20 text-center">
        <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-xl shadow-slate-200/70">
          <div className="mx-auto grid size-16 place-items-center rounded-full bg-emerald-100 text-xl font-black text-emerald-700">
            OK
          </div>
          <h1 className="mt-6 text-4xl font-black">{status}</h1>
          {purchase ? (
            <p className="mt-4 text-base font-semibold text-slate-600">
              {purchase.batchTitle} is now available in your dashboard.
            </p>
          ) : null}
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/dashboard" className="rounded-full bg-slate-950 px-7 py-4 text-sm font-black text-white">
              Go to Dashboard
            </Link>
            <Link href="/my-courses" className="rounded-full border border-emerald-200 px-7 py-4 text-sm font-black text-emerald-700">
              My Courses
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={<main className="grid min-h-screen place-items-center bg-slate-950 text-white">Confirming payment...</main>}>
      <PaymentSuccessContent />
    </Suspense>
  );
}
