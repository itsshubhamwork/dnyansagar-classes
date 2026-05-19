import { Batch } from "@/data/batches";

export type CashfreeSandboxOrder = {
  orderId: string;
  amount: number;
  customerId: string;
  customerEmail: string;
  paymentSessionId: string;
  mode: "sandbox";
};

export function createCashfreeSandboxOrder(input: {
  batch: Batch;
  userId: string;
  email: string;
  orderId: string;
}): CashfreeSandboxOrder {
  return {
    orderId: input.orderId,
    amount: input.batch.price,
    customerId: input.userId,
    customerEmail: input.email,
    paymentSessionId: `sandbox_session_${input.orderId}`,
    mode: "sandbox",
  };
}

export const cashfreeSandboxNotes = [
  "Create real Cashfree orders from a server route using the app id and secret key.",
  "Never expose Cashfree secret keys in the browser.",
  "After webhook verification, update the Firestore purchase status to paid.",
];
