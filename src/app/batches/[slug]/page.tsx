import { redirect } from "next/navigation";
import { getBatchBySlug } from "@/data/batches";

export default async function LegacyBatchSlugPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const batch = getBatchBySlug(slug);

  redirect(batch ? `/batch/${batch.id}` : "/batches");
}
