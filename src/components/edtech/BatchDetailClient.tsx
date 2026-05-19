"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { memo, useEffect, useMemo, useState } from "react";
import { Footer } from "@/components/edtech/Footer";
import { SectionHeading } from "@/components/edtech/SectionHeading";
import { WhatsAppWidget } from "@/components/edtech/WhatsAppWidget";
import { Navbar } from "@/components/Navbar";
import { useAuth } from "@/context/AuthContext";
import { formatPrice } from "@/data/batches";
import { EdtechBatch, hasPurchasedBatch } from "@/lib/edtech";
import { optimizeCloudinaryUrl } from "@/lib/media";

const PaymentModal = dynamic(
  () => import("@/components/edtech/PaymentModal").then((module) => module.PaymentModal),
  { ssr: false },
);

export function BatchDetailClient({ batch }: { batch: EdtechBatch }) {
  const { user } = useAuth();
  const [owned, setOwned] = useState(false);
  const [paymentOpen, setPaymentOpen] = useState(false);
  const firstLecture = batch.modules[0]?.lectures[0];
  const totalLectures = useMemo(
    () => batch.modules.reduce((total, batchModule) => total + batchModule.lectures.length, 0),
    [batch.modules],
  );

  useEffect(() => {
    if (!user) {
      setOwned(false);
      return;
    }

    let active = true;
    hasPurchasedBatch(user.uid, batch.id)
      .then((hasAccess) => {
        if (active) setOwned(hasAccess);
      })
      .catch(() => {
        if (active) setOwned(false);
      });

    return () => {
      active = false;
    };
  }, [batch.id, user]);

  return (
    <main className="premium-shell text-white">
      <Navbar />
      <section className="relative overflow-hidden bg-slate-950 text-white">
        <Image src={optimizeCloudinaryUrl(batch.thumbnailUrl)} alt={batch.title} fill priority sizes="100vw" className="absolute inset-0 object-cover opacity-30" />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/90 to-slate-950/30" />
        <div className="relative mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 md:py-24 lg:grid-cols-[1fr_420px] lg:px-8">
          <div>
            <div className="flex flex-wrap gap-2">
              <span className="rounded-full bg-emerald-400 px-4 py-2 text-sm font-black text-slate-950">{batch.type} Batch</span>
              <span className="rounded-full bg-white/10 px-4 py-2 text-sm font-black backdrop-blur">{batch.category}</span>
            </div>
            <h1 className="mt-6 max-w-4xl text-5xl font-black leading-tight tracking-tight md:text-7xl">{batch.title}</h1>
            <p className="mt-5 max-w-2xl text-lg font-semibold leading-8 text-slate-200">{batch.description}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              {owned && firstLecture ? (
                <Link href={`/lecture/${firstLecture.id}`} className="rounded-full bg-emerald-500 px-7 py-4 text-center text-base font-black text-slate-950">
                  Continue Learning
                </Link>
              ) : (
                <button type="button" onClick={() => setPaymentOpen(true)} className="rounded-full bg-emerald-500 px-7 py-4 text-center text-base font-black text-slate-950">
                  Buy Now
                </button>
              )}
              {!user ? <Link href="/signup" className="rounded-full border border-white/30 px-7 py-4 text-center text-base font-black text-white">Register First</Link> : null}
            </div>
          </div>
          <aside className="glass-panel rounded-2xl p-6 text-white">
            <p className="text-sm font-black uppercase tracking-[0.18em] text-emerald-700">Batch summary</p>
            <p className="mt-4 text-4xl font-black">{formatPrice(batch.price)}</p>
            <dl className="mt-6 grid gap-4 text-sm font-bold">
              <div><dt className="text-slate-500">Duration</dt><dd>{batch.duration}</dd></div>
              <div><dt className="text-slate-500">Subjects</dt><dd>{batch.subjects.join(", ")}</dd></div>
              <div><dt className="text-slate-500">Faculty</dt><dd>{batch.faculty.join(", ")}</dd></div>
              <div><dt className="text-slate-500">Lectures</dt><dd>{totalLectures}</dd></div>
            </dl>
          </aside>
        </div>
      </section>

      <section className="px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[0.8fr_1.2fr]">
          <SectionHeading align="left" eyebrow="Features" title="What unlocks after purchase" />
          <div className="grid gap-4 sm:grid-cols-2">
            {batch.features.map((feature) => <FeatureCard key={feature} feature={feature} />)}
          </div>
        </div>
      </section>

      <section className="px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <SectionHeading eyebrow="Curriculum" title="Modules and lectures" />
          <div className="mt-10 space-y-5">
            {batch.modules.map((batchModule) => (
              <div key={batchModule.id} className="rounded-2xl border border-white/10 bg-white/[0.055] p-5 shadow-xl shadow-black/20 backdrop-blur-2xl">
                <h3 className="text-2xl font-black">{batchModule.title}</h3>
                <div className="mt-4 grid gap-3">
                  {batchModule.lectures.slice(0, 80).map((lecture) => (
                    <div key={lecture.id} className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-white/[0.055] p-4 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="font-black">{lecture.title}</p>
                        <p className="text-sm font-semibold text-zinc-400">{lecture.duration} | Notes: {lecture.notesUrl ? "available" : "not uploaded"}</p>
                      </div>
                      {owned ? <Link href={`/lecture/${lecture.id}`} className="rounded-xl bg-white px-4 py-2 text-sm font-black text-slate-950">Open</Link> : <span className="rounded-xl border border-white/10 bg-white/[0.07] px-4 py-2 text-sm font-black text-zinc-400">Locked</span>}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
      <WhatsAppWidget />
      {paymentOpen ? <PaymentModal batch={batch} open={paymentOpen} onClose={() => setPaymentOpen(false)} /> : null}
    </main>
  );
}

const FeatureCard = memo(function FeatureCard({ feature }: { feature: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.055] p-5 shadow-xl shadow-black/10 backdrop-blur-2xl">
      <p className="text-lg font-bold text-white">{feature}</p>
    </div>
  );
});
