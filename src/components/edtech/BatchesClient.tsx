"use client";

import { memo, useMemo, useState } from "react";
import { BatchCard } from "@/components/edtech/BatchCard";
import { EmptyState } from "@/components/edtech/EmptyState";
import { Footer } from "@/components/edtech/Footer";
import { SectionHeading } from "@/components/edtech/SectionHeading";
import { SkeletonCards } from "@/components/edtech/Skeleton";
import { WhatsAppWidget } from "@/components/edtech/WhatsAppWidget";
import { Navbar } from "@/components/Navbar";
import { BatchType, ExamCategory } from "@/data/batches";
import { useBatches } from "@/hooks/useEdtech";
import type { EdtechBatch } from "@/lib/edtech";

const exams: Array<ExamCategory | "All"> = ["All", "IIT JEE", "NEET", "MHT CET"];
const types: Array<BatchType | "All"> = ["All", "Offline", "Online", "Hybrid"];

export function BatchesClient({ initialBatches }: { initialBatches: EdtechBatch[] }) {
  const { batches, loading, error } = useBatches(initialBatches, 24);
  const [exam, setExam] = useState<ExamCategory | "All">("All");
  const [type, setType] = useState<BatchType | "All">("All");

  const filtered = useMemo(
    () =>
      batches.filter((batch) => {
        const examMatch = exam === "All" || batch.category === exam;
        const typeMatch = type === "All" || batch.type === type;
        return examMatch && typeMatch;
      }),
    [batches, exam, type],
  );

  return (
    <main className="premium-shell text-white">
      <Navbar />
      <section className="premium-grid px-4 py-16 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Batches"
          title="Find the right IIT JEE, NEET, or MHT CET batch"
          description="Published batches are cached with modules, lectures, notes, pricing, and purchase unlock."
        />
        <div className="mx-auto mt-10 max-w-7xl rounded-2xl border border-white/10 bg-white/[0.055] p-4 shadow-xl shadow-black/20 backdrop-blur-2xl">
          <div className="grid gap-4 lg:grid-cols-2">
            <FilterGroup label="Exam" items={exams} value={exam} onChange={(value) => setExam(value as ExamCategory | "All")} />
            <FilterGroup label="Batch type" items={types} value={type} onChange={(value) => setType(value as BatchType | "All")} />
          </div>
        </div>
      </section>
      <section className="px-4 pb-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          {loading ? (
            <SkeletonCards />
          ) : error ? (
            <EmptyState title="Unable to load batches" description={error} />
          ) : filtered.length ? (
            <div className="grid gap-6 lg:grid-cols-3">
              {filtered.map((batch) => <BatchCard key={batch.id} batch={batch} />)}
            </div>
          ) : (
            <EmptyState title="No matching batch found" description="Try changing filters or ask admin to publish a batch." />
          )}
        </div>
      </section>
      <Footer />
      <WhatsAppWidget />
    </main>
  );
}

const FilterGroup = memo(function FilterGroup({
  label,
  items,
  value,
  onChange,
}: {
  label: string;
  items: string[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <p className="mb-3 text-xs font-black uppercase tracking-[0.18em] text-slate-500">{label}</p>
      <div className="flex flex-wrap gap-2">
        {items.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => onChange(item)}
            className={`rounded-full px-4 py-2 text-sm font-black transition ${
              value === item ? "bg-white text-slate-950" : "border border-white/10 bg-white/[0.07] text-zinc-300 hover:bg-white/[0.11] hover:text-white"
            }`}
          >
            {item}
          </button>
        ))}
      </div>
    </div>
  );
});
