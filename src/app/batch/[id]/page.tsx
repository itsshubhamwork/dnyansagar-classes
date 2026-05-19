import Link from "next/link";
import { BatchDetailClient } from "@/components/edtech/BatchDetailClient";
import { Navbar } from "@/components/Navbar";
import { getBatchById } from "@/lib/edtech";

export const revalidate = 60;

export default async function BatchPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const batch = await getBatchById(id);

  if (!batch) {
    return (
      <main className="min-h-screen bg-slate-50">
        <Navbar />
        <div className="mx-auto max-w-3xl px-4 py-20 text-center">
          <h1 className="text-3xl font-black">Batch not found</h1>
          <Link href="/batches" className="mt-6 inline-flex rounded-full bg-slate-950 px-6 py-3 text-sm font-black text-white">Browse Batches</Link>
        </div>
      </main>
    );
  }

  return <BatchDetailClient batch={batch} />;
}
