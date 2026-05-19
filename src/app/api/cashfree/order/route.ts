import { NextResponse } from "next/server";

type CashfreeOrderResponse = {
  payment_session_id?: string;
  order_id?: string;
};

export async function POST(request: Request) {
  const body = (await request.json()) as {
    orderId?: string;
    amount?: number;
    customerId?: string;
    customerEmail?: string;
    customerName?: string;
    batchTitle?: string;
  };

  if (!body.orderId || !body.amount || !body.customerId) {
    return NextResponse.json({ error: "Missing order details." }, { status: 400 });
  }

  const appId = process.env.CASHFREE_APP_ID;
  const secretKey = process.env.CASHFREE_SECRET_KEY;
  const baseUrl = process.env.CASHFREE_BASE_URL || "https://sandbox.cashfree.com/pg";

  if (!appId || !secretKey) {
    return NextResponse.json({
      orderId: body.orderId,
      paymentSessionId: `sandbox_session_${body.orderId}`,
      mode: "local-sandbox",
    });
  }

  const response = await fetch(`${baseUrl}/orders`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-version": "2023-08-01",
      "x-client-id": appId,
      "x-client-secret": secretKey,
    },
    body: JSON.stringify({
      order_id: body.orderId,
      order_amount: body.amount,
      order_currency: "INR",
      order_note: body.batchTitle || "Dnyansagar Classes batch purchase",
      customer_details: {
        customer_id: body.customerId,
        customer_email: body.customerEmail || "student@dnyansagar.test",
        customer_phone: "9999999999",
        customer_name: body.customerName || "Dnyansagar Student",
      },
    }),
  });

  const data = (await response.json().catch(() => null)) as CashfreeOrderResponse | { message?: string } | null;

  if (!response.ok) {
    return NextResponse.json(
      { error: data && "message" in data ? data.message : "Cashfree sandbox order failed." },
      { status: response.status },
    );
  }

  return NextResponse.json({
    orderId: "order_id" in (data ?? {}) ? (data as CashfreeOrderResponse).order_id : body.orderId,
    paymentSessionId:
      "payment_session_id" in (data ?? {})
        ? (data as CashfreeOrderResponse).payment_session_id
        : `sandbox_session_${body.orderId}`,
    mode: "cashfree-sandbox",
  });
}
