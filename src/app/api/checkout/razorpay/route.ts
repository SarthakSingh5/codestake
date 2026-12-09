import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server-client";
import { detectCountryCode, getCurrencyForCountry } from "@/lib/currency";
import { createRazorpayOrderForUser } from "@/lib/razorpay";

export async function POST(req: Request) {
  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { amountCents, timeZone } = await req.json();

    if (!amountCents || Number(amountCents) <= 0) {
      return NextResponse.json({ error: "Invalid amount" }, { status: 400 });
    }

    const countryCode = detectCountryCode(req, typeof timeZone === "string" ? timeZone : undefined);
    const targetCurrency = getCurrencyForCountry(countryCode);

    const orderPayload = await createRazorpayOrderForUser({
      userId: user.id,
      amountCents: Number(amountCents),
      receiptPrefix: "receipt_codestake",
      targetCurrency,
    });

    return NextResponse.json({
      ...orderPayload,
      countryCode,
      userEmail: user.email ?? undefined,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to create order";
    console.error("Razorpay Order Error:", error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
