import Link from "next/link";
import Image from "next/image";
import { memo } from "react";
import { formatPrice } from "@/data/batches";
import type { EdtechBatch } from "@/lib/edtech";
import { optimizeCloudinaryUrl } from "@/lib/media";

const typeStyles: Record<EdtechBatch["type"], string> = {
  Offline: "border-amber-300/25 bg-amber-400/10 text-amber-100",
  Online: "border-cyan-300/25 bg-cyan-400/10 text-cyan-100",
  Hybrid: "border-emerald-300/25 bg-emerald-400/10 text-emerald-100",
};

function BatchCardComponent({ batch, compact = false }: { batch: EdtechBatch; compact?: boolean }) {
  return (
    <article className="group overflow-hidden rounded-2xl border border-white/10 bg-white/[0.055] shadow-xl shadow-black/20 backdrop-blur-2xl transition duration-300 hover:-translate-y-1 hover:border-cyan-300/30 hover:bg-white/[0.08] hover:shadow-cyan-500/10">
      <Link href={`/batch/${batch.id}`} className="block">
        <div className="relative h-52 overflow-hidden bg-slate-900">
          <Image
            src={optimizeCloudinaryUrl(batch.thumbnailUrl)}
            alt={`${batch.title} thumbnail`}
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="h-full w-full object-cover opacity-90 transition duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/10 to-transparent" />
          <div className="absolute left-4 top-4 flex flex-wrap gap-2">
            <span className="rounded-full border border-white/15 bg-white/15 px-3 py-1.5 text-xs font-bold text-white backdrop-blur">
              {batch.category}
            </span>
            <span className={`rounded-full border px-3 py-1.5 text-xs font-bold backdrop-blur ${typeStyles[batch.type]}`}>
              {batch.type} Batch
            </span>
          </div>
          <div className="absolute bottom-4 left-4 right-4 text-white">
            <p className="text-sm font-bold text-emerald-100">{batch.duration}</p>
            <h3 className="mt-1 text-2xl font-black leading-tight">{batch.title}</h3>
          </div>
        </div>
      </Link>

      <div className="p-5">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-3xl font-black text-white">{formatPrice(batch.price)}</p>
            <p className="text-sm font-semibold text-cyan-200">Published batch</p>
          </div>
          <p className="rounded-2xl border border-white/10 bg-white/[0.07] px-3 py-2 text-right text-xs font-bold text-zinc-300">
            {batch.duration}
          </p>
        </div>

        <div className="mt-5 grid gap-3 text-sm font-semibold text-zinc-400">
          <p>
            <span className="font-black text-white">Subjects:</span>{" "}
            {batch.subjects.join(", ")}
          </p>
          <p>
            <span className="font-black text-white">Teachers:</span>{" "}
            {batch.faculty.join(", ")}
          </p>
        </div>

        {!compact ? (
          <ul className="mt-5 space-y-2">
            {batch.features.slice(0, 4).map((feature) => (
              <li key={feature} className="flex gap-2 text-sm font-semibold text-zinc-400">
                <span className="mt-1 size-2 rounded-full bg-cyan-400" />
                {feature}
              </li>
            ))}
          </ul>
        ) : null}

        <div className="mt-6 grid grid-cols-2 gap-3">
          <Link
            href={`/batch/${batch.id}`}
            className="rounded-2xl border border-white/10 px-4 py-3 text-center text-sm font-bold text-zinc-200 transition hover:border-cyan-300/40 hover:bg-white/[0.08] hover:text-white"
          >
            Details
          </Link>
          <Link
            href={`/batch/${batch.id}`}
            className="rounded-2xl bg-gradient-to-r from-cyan-400 to-violet-500 px-4 py-3 text-center text-sm font-bold text-white shadow-lg shadow-cyan-500/15 transition hover:-translate-y-0.5"
          >
            Buy Now
          </Link>
        </div>
      </div>
    </article>
  );
}

export const BatchCard = memo(BatchCardComponent);
