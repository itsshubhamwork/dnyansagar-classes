"use client";

import { BatchCard } from "@/components/edtech/BatchCard";
import { EmptyState } from "@/components/edtech/EmptyState";
import { SkeletonCards } from "@/components/edtech/Skeleton";
import { useBatches } from "@/hooks/useEdtech";
import type { EdtechBatch } from "@/lib/edtech";

export function FeaturedBatches({ initialBatches = [] }: { initialBatches?: EdtechBatch[] }) {
  const { batches, loading, error } = useBatches(initialBatches, 6);

  if (loading) return <SkeletonCards />;

  if (error) {
    return (
      <EmptyState
        title="Unable to load batches"
        description={error}
      />
    );
  }

  if (!batches.length) {
    return (
      <EmptyState
        title="No published batches yet"
        description="Published Firestore batches will appear here automatically."
      />
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {batches.slice(0, 6).map((batch) => (
        <BatchCard key={batch.id} batch={batch} />
      ))}
    </div>
  );
}
