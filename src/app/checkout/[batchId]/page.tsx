import { redirect } from "next/navigation";

export default async function LegacyCheckoutPage({
  params,
}: {
  params: Promise<{ batchId: string }>;
}) {
  const { batchId } = await params;
  redirect(`/batch/${batchId}`);
}
