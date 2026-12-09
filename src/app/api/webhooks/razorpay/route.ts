import { NextResponse } from "next/server";
import { settleRazorpayPayment, verifyRazorpayWebhookSignature } from "@/lib/razorpay";

export async function POST(req: Request) {
  try {
    const textBody = await req.text();
    const signature = req.headers.get("x-razorpay-signature");

    if (!signature || !process.env.RAZORPAY_WEBHOOK_SECRET) {
      return NextResponse.json({ error: "Invalid signature or missing secret" }, { status: 400 });
    }

    if (!verifyRazorpayWebhookSignature(textBody, signature)) {
      return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
    }

    const payload = JSON.parse(textBody);

    if (payload.event === "payment.captured" || payload.event === "order.paid") {
      const payment = payload.payload?.payment?.entity;
      const order = payload.payload?.order?.entity;

      const userId = payment?.notes?.userId ?? order?.notes?.userId;
      const baseAmountCentsStr =
        payment?.notes?.baseAmountCents ?? order?.notes?.baseAmountCents;

      if (!payment?.id || !userId || !baseAmountCentsStr) {
        return NextResponse.json({ error: "Missing metadata notes" }, { status: 400 });
      }

      const baseAmountCents = parseInt(String(baseAmountCentsStr), 10);
      if (!Number.isFinite(baseAmountCents) || baseAmountCents <= 0) {
        return NextResponse.json({ error: "Invalid metadata amount" }, { status: 400 });
      }

      await settleRazorpayPayment({
        userId: String(userId),
        paymentId: String(payment.id),
        amountCents: baseAmountCents,
      });
    }

    return NextResponse.json({ received: true });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Webhook processing failed";
    console.error("Razorpay Webhook Error:", error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
