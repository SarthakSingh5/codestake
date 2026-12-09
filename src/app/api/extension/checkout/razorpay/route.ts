import { NextResponse } from "next/server";
import { detectCountryCode, getCurrencyForCountry } from "@/lib/currency";
import { createRazorpayOrderForUser } from "@/lib/razorpay";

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
    const { userId, amountCents, timeZone } = await req.json();

    if (!userId || typeof userId !== "string") {
      return NextResponse.json({ error: "Missing userId" }, { status: 400, headers: corsHeaders });
    }

    if (!amountCents || Number(amountCents) <= 0) {
      return NextResponse.json({ error: "Invalid amount" }, { status: 400, headers: corsHeaders });
    }

    const countryCode = detectCountryCode(req, typeof timeZone === "string" ? timeZone : undefined);
    const targetCurrency = getCurrencyForCountry(countryCode);

    const orderPayload = await createRazorpayOrderForUser({
      userId,
      amountCents: Number(amountCents),
      receiptPrefix: "receipt_cs_ext",
      targetCurrency,
    });

    return NextResponse.json(
      {
        ...orderPayload,
        countryCode,
      },
      { headers: corsHeaders }
    );
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to create order";
    console.error("Extension Razorpay Order Error:", error);
    return NextResponse.json({ error: message }, { status: 500, headers: corsHeaders });
  }
}
