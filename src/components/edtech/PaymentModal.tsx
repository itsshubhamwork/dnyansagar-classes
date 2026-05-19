"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { formatPrice } from "@/data/batches";
import { useAuth } from "@/context/AuthContext";
import { EdtechBatch, createPurchaseOrder } from "@/lib/edtech";

function QrCode({ orderId }: { orderId: string }) {
  const seed = orderId.length || 1;
  return (
    <div className="grid size-48 grid-cols-6 gap-1 rounded-3xl bg-white p-4">
      {Array.from({ length: 36 }).map((_, index) => (
        <span
          key={index}
          className={`rounded ${((index * seed) % 5 === 0 || index < 6 || index % 6 === 0) ? "bg-slate-950" : "bg-emerald-100"}`}
        />
      ))}
    </div>
  );
}

export function PaymentModal({
  batch,
  open,
  onClose,
}: {
  batch: EdtechBatch;
  open: boolean;
  onClose: () => void;
}) {
  const { user } = useAuth();
  const router = useRouter();
  const [method, setMethod] = useState<"cashfree" | "qr">("cashfree");
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");
  const previewOrderId = `cf_sandbox_${batch.id}`;

  if (!open) return null;

  async function startPayment() {
    if (!user) {
      router.push(`/login?next=/batch/${batch.id}`);
      return;
    }

    setProcessing(true);
    setError("");
    try {
      const order = await createPurchaseOrder({
        userId: user.uid,
        userEmail: user.email,
        userName: user.displayName,
        batch,
        method,
      });
      router.push(`/payment-success?purchaseId=${order.purchaseId}&session=${order.paymentSessionId}`);
    } catch (paymentError) {
      setError(paymentError instanceof Error ? paymentError.message : "Unable to create payment order.");
    } finally {
      setProcessing(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[60] grid place-items-center bg-slate-950/75 px-4 backdrop-blur-md">
      <div className="w-full max-w-2xl rounded-3xl border border-white/70 bg-white/90 p-6 shadow-2xl shadow-black/25 backdrop-blur-xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.18em] text-emerald-700">
              Secure checkout
            </p>
            <h2 className="mt-2 text-3xl font-black">Complete payment</h2>
            <p className="mt-2 text-sm font-semibold text-slate-500">
              {batch.title} | {formatPrice(batch.price)}
            </p>
          </div>
          <button type="button" onClick={onClose} className="grid size-10 place-items-center rounded-full bg-slate-100 font-black">
            x
          </button>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <button
            type="button"
            onClick={() => setMethod("cashfree")}
            className={`rounded-3xl border p-5 text-left ${method === "cashfree" ? "border-emerald-500 bg-emerald-50" : "border-slate-200 bg-white"}`}
          >
            <p className="font-black">Cashfree Sandbox</p>
            <p className="mt-2 text-sm font-semibold text-slate-500">Creates a server-side sandbox order and stores the pending purchase.</p>
          </button>
          <button
            type="button"
            onClick={() => setMethod("qr")}
            className={`rounded-3xl border p-5 text-left ${method === "qr" ? "border-emerald-500 bg-emerald-50" : "border-slate-200 bg-white"}`}
          >
            <p className="font-black">QR Payment</p>
            <p className="mt-2 text-sm font-semibold text-slate-500">UPI-style sandbox QR flow with Firestore unlock on confirmation.</p>
          </button>
        </div>

        {method === "qr" ? (
          <div className="mt-6 flex flex-col items-center rounded-3xl bg-slate-950 p-5 text-white">
            <QrCode orderId={previewOrderId} />
            <p className="mt-4 text-sm font-bold text-slate-300">Scan test QR and confirm to unlock this batch.</p>
          </div>
        ) : null}

        {error ? <p className="mt-4 rounded-2xl bg-red-50 px-4 py-3 text-sm font-bold text-red-700">{error}</p> : null}

        <button
          type="button"
          onClick={startPayment}
          disabled={processing}
          className="mt-6 w-full rounded-2xl bg-slate-950 px-6 py-4 text-base font-black text-white disabled:bg-slate-400"
        >
          {processing ? "Creating order..." : method === "qr" ? "I Paid via QR - Unlock" : "Pay with Cashfree Sandbox"}
        </button>
      </div>
    </div>
  );
}
