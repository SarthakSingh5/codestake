import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server-client";
import {
  createRazorpayClient,
  settleRazorpayPayment,
  verifyRazorpayPaymentSignature,
} from "@/lib/razorpay";

export const dynamic = "force-dynamic";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

export async function OPTIONS() {
  return NextResponse.json({}, { headers: corsHeaders });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      amountCents,
    } = body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return NextResponse.json(
        { error: "Missing payment verification parameters" },
        { status: 400, headers: corsHeaders }
      );
    }

    if (!process.env.RAZORPAY_KEY_SECRET || !process.env.RAZORPAY_KEY_ID) {
      return NextResponse.json(
        { error: "Razorpay not configured on server" },
        { status: 500, headers: corsHeaders }
      );
    }

    if (!verifyRazorpayPaymentSignature(razorpay_order_id, razorpay_payment_id, razorpay_signature)) {
      return NextResponse.json(
        { error: "Invalid payment signature" },
        { status: 400, headers: corsHeaders }
      );
    }

    // Fetch authoritative order metadata from Razorpay so client cannot tamper with userId or credit amount.
    const razorpay = createRazorpayClient();
    const order = await razorpay.orders.fetch(razorpay_order_id);
    const notes = order?.notes as Record<string, string | number> | undefined;
    const orderUserId = notes?.userId ? String(notes.userId) : null;
    const orderAmountCents = notes?.baseAmountCents
      ? parseInt(String(notes.baseAmountCents), 10)
      : 0;

    let targetUserId: string | null = orderUserId || body.userId || null;

    if (orderUserId && body.userId && orderUserId !== body.userId) {
      return NextResponse.json(
        { error: "Order ownership mismatch" },
        { status: 403, headers: corsHeaders }
      );
    }

    // Fall back to server session if userId was not attached in order notes or body.
    if (!targetUserId) {
      try {
        const supabase = await createSupabaseServerClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (user) {
          targetUserId = user.id;
        }
      } catch {
        // Ignore session fallback errors for extension requests
      }
    }

    if (!targetUserId) {
      return NextResponse.json({ error: "Missing userId" }, { status: 400, headers: corsHeaders });
    }

    const creditAmount =
      orderAmountCents > 0
        ? orderAmountCents
        : parseInt(String(amountCents || "0"), 10);

    if (!Number.isFinite(creditAmount) || creditAmount <= 0) {
      return NextResponse.json({ error: "Invalid credit amount" }, { status: 400, headers: corsHeaders });
    }

    const result = await settleRazorpayPayment({
      userId: targetUserId,
      paymentId: razorpay_payment_id,
      amountCents: creditAmount,
    });

    return NextResponse.json(
      {
        success: true,
        alreadyProcessed: result.alreadyProcessed,
      },
      { headers: corsHeaders }
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Internal error";
    console.error("Razorpay verification error:", err);
    return NextResponse.json({ error: message }, { status: 500, headers: corsHeaders });
  }
}
