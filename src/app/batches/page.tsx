import { BatchesClient } from "@/components/edtech/BatchesClient";
import { getFirestoreBatches } from "@/lib/edtech";

export const revalidate = 60;

export default async function BatchesPage() {
  const batches = await getFirestoreBatches(24).catch(() => []);
  return <BatchesClient initialBatches={batches} />;
}
