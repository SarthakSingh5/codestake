import crypto from "crypto";
import Razorpay from "razorpay";
import { createSupabaseAdminClient } from "@/lib/supabase/admin-client";
import { convertUsdCentsToTargetCurrency, getLiveUsdRates } from "@/lib/currency";

const inflightSettlements = new Map<string, Promise<{ alreadyProcessed: boolean }>>();

function getRazorpayCredentials() {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!keyId || !keySecret) {
    throw new Error("Razorpay not configured on server");
  }

  return { keyId, keySecret };
}

/** Creates an authenticated server-side Razorpay SDK instance. */
export function createRazorpayClient(): Razorpay {
  const { keyId, keySecret } = getRazorpayCredentials();
  return new Razorpay({ key_id: keyId, key_secret: keySecret });
}

function timingSafeHexEqual(expectedHex: string, actualHex: string): boolean {
  const expectedBuf = Buffer.from(expectedHex, "utf8");
  const actualBuf = Buffer.from(actualHex, "utf8");
  if (expectedBuf.length !== actualBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}

/** Verifies Razorpay Checkout signature: HMAC-SHA256(order_id|payment_id, RAZORPAY_KEY_SECRET). */
export function verifyRazorpayPaymentSignature(
  orderId: string,
  paymentId: string,
  signature: string
): boolean {
  const { keySecret } = getRazorpayCredentials();
  const expected = crypto
    .createHmac("sha256", keySecret)
    .update(`${orderId}|${paymentId}`)
    .digest("hex");

  return timingSafeHexEqual(expected, signature);
}

/** Verifies Razorpay Webhook signature: HMAC-SHA256(rawBody, RAZORPAY_WEBHOOK_SECRET). */
export function verifyRazorpayWebhookSignature(
  rawBody: string,
  signature: string
): boolean {
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!webhookSecret) {
    return false;
  }

  const expected = crypto
    .createHmac("sha256", webhookSecret)
    .update(rawBody)
    .digest("hex");

  return timingSafeHexEqual(expected, signature);
}

/** Creates a Razorpay order in the user's local currency using live FX rates (with INR fallback if international currencies are disabled). */
export async function createRazorpayOrderForUser({
  userId,
  amountCents,
  receiptPrefix,
  targetCurrency = "INR",
}: {
  userId: string;
  amountCents: number;
  receiptPrefix: string;
  targetCurrency?: string;
}) {
  const parsedAmountCents = Math.round(Number(amountCents));
  if (!Number.isFinite(parsedAmountCents) || parsedAmountCents <= 0) {
    throw new Error("Invalid amount");
  }

  const { keyId } = getRazorpayCredentials();
  const razorpay = createRazorpayClient();
  const rates = await getLiveUsdRates();

  let conversion = convertUsdCentsToTargetCurrency(parsedAmountCents, targetCurrency, rates);
  let order;

  try {
    order = await razorpay.orders.create({
      amount: conversion.amountSubunits,
      currency: conversion.currency,
      receipt: `${receiptPrefix}_${Date.now()}`,
      notes: {
        userId,
        baseAmountCents: parsedAmountCents.toString(),
      },
    });
  } catch (err) {
    if (conversion.currency === "INR") {
      throw err;
    }
    // If International Payments is not enabled on the Razorpay account, fall back to live INR.
    conversion = convertUsdCentsToTargetCurrency(parsedAmountCents, "INR", rates);
    order = await razorpay.orders.create({
      amount: conversion.amountSubunits,
      currency: "INR",
      receipt: `${receiptPrefix}_${Date.now()}`,
      notes: {
        userId,
        baseAmountCents: parsedAmountCents.toString(),
      },
    });
  }

  return {
    orderId: order.id,
    amount: order.amount,
    currency: order.currency,
    keyId,
    displayAmount: conversion.displayAmount,
    exchangeRate: conversion.rate,
  };
}

/** Credits wallet balance and records a deposit transaction idempotently for a Razorpay payment. */
export async function settleRazorpayPayment({
  userId,
  paymentId,
  amountCents,
}: {
  userId: string;
  paymentId: string;
  amountCents: number;
}): Promise<{ alreadyProcessed: boolean }> {
  const existingPromise = inflightSettlements.get(paymentId);
  if (existingPromise) {
    return existingPromise;
  }

  const settlementPromise = (async () => {
    const adminClient = createSupabaseAdminClient();

    const { data: existingTx } = await adminClient
      .from("transactions")
      .select("id")
      .eq("reference_id", paymentId)
      .limit(1)
      .maybeSingle();

    if (existingTx) {
      return { alreadyProcessed: true };
    }

    const creditAmount = Math.round(Number(amountCents));
    if (!Number.isFinite(creditAmount) || creditAmount <= 0) {
      throw new Error("Invalid settlement amount");
    }

    const { data: addSuccess, error: rpcError } = await adminClient.rpc("add_wallet_balance", {
      p_user_id: userId,
      p_amount: creditAmount,
    });

    if (rpcError || !addSuccess) {
      console.error("Critical: Failed to credit wallet balance after Razorpay settlement", rpcError);
      throw new Error("Database update failed");
    }

    const { error: txError } = await adminClient.from("transactions").insert({
      user_id: userId,
      amount_cents: creditAmount,
      type: "deposit",
      reference_id: paymentId,
    });

    if (txError) {
      console.error("Warning: Wallet credited but transaction log insert failed:", txError);
    }

    return { alreadyProcessed: false };
  })();

  inflightSettlements.set(paymentId, settlementPromise);
  try {
    return await settlementPromise;
  } finally {
    inflightSettlements.delete(paymentId);
  }
}

