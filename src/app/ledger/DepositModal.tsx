"use client";

import { useState, useEffect, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { loadRazorpay, openRazorpayModal } from "@/lib/loadRazorpay";

const emptySubscribe = () => () => {};

export default function PayDebtModal({ debtAmountCents }: { debtAmountCents: number }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isRazorpayOpen, setIsRazorpayOpen] = useState(false);
  const [isSettled, setIsSettled] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  useEffect(() => {
    const handlePageShow = (event: PageTransitionEvent) => {
      if (event.persisted) {
        setIsLoading(false);
        setIsRazorpayOpen(false);
        setIsOpen(false);
        setError(null);
        setStatusMessage(null);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isRazorpayOpen && !isLoading) {
        setIsOpen(false);
        setError(null);
        setStatusMessage(null);
      }
    };

    window.addEventListener("pageshow", handlePageShow);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("pageshow", handlePageShow);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isRazorpayOpen, isLoading]);

  const amountCents = debtAmountCents;

  const handleRazorpay = async () => {
    setIsLoading(true);
    setError(null);
    setStatusMessage("Loading Razorpay Checkout...");

    try {
      const sdkLoaded = await loadRazorpay();
      if (!sdkLoaded || !window.Razorpay) {
        setError("Could not load Razorpay SDK. Please check your connection or ad-blocker.");
        setIsLoading(false);
        setStatusMessage(null);
        return;
      }

      setStatusMessage("Creating secure Razorpay order...");
      const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      const res = await fetch("/api/checkout/razorpay", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amountCents, timeZone }),
      });
      const data = await res.json();

      if (!res.ok || !data.orderId) {
        setError(data.error || "Failed to initialize Razorpay checkout.");
        setIsLoading(false);
        setStatusMessage(null);
        return;
      }

      setIsRazorpayOpen(true);
      setStatusMessage("Complete payment in Razorpay window...");

      openRazorpayModal({
        keyId: data.keyId,
        amount: data.amount,
        currency: data.currency,
        orderId: data.orderId,
        description: `Clear Debt $${(amountCents / 100).toFixed(2)} USD`,
        prefillEmail: data.userEmail,
        onSuccess: async (response) => {
          setIsRazorpayOpen(false);
          setIsLoading(true);
          setStatusMessage("Payment captured! Verifying signature...");
          try {
            const verifyRes = await fetch("/api/checkout/razorpay/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                amountCents,
              }),
            });
            const verifyData = await verifyRes.json().catch(() => ({}));
            if (!verifyRes.ok) {
              setError(
                verifyData.error ||
                  "Payment captured, waiting on webhook confirmation. Please refresh your ledger shortly before retrying."
              );
              setIsLoading(false);
              setStatusMessage(null);
              return;
            }
            setIsSettled(true);
            setIsLoading(false);
            setStatusMessage("Debt cleared! Updating your ledger...");
            setTimeout(() => {
              window.location.reload();
            }, 700);
          } catch (verifyErr) {
            console.error(verifyErr);
            setError(
              "Payment captured, waiting on webhook confirmation. Please refresh your ledger shortly before retrying."
            );
            setIsLoading(false);
            setStatusMessage(null);
          }
        },
        onDismiss: () => {
          setIsRazorpayOpen(false);
          setIsLoading(false);
          setStatusMessage(null);
          setError("Checkout was closed. Click below whenever you are ready to pay.");
        },
      });
    } catch (err) {
      console.error(err);
      setIsRazorpayOpen(false);
      setError("Network connection error. Please try again.");
      setIsLoading(false);
      setStatusMessage(null);
    }
  };

  return (
    <>
      <button
        onClick={() => {
          setError(null);
          setStatusMessage(null);
          setIsSettled(false);
          setIsOpen(true);
        }}
        className="nb-btn nb-btn-danger mt-auto w-full py-4 text-white text-base sm:text-lg tracking-[0.2em] font-black uppercase shadow-[4px_4px_0_0_#000] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0_0_#000] transition-all"
      >
        PAY DEBT
      </button>

      {mounted && isOpen && !isRazorpayOpen && createPortal(
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="nb-box p-6 sm:p-8 max-w-md w-full text-center relative overflow-hidden bg-white border-8 border-black shadow-[12px_12px_0_0_#000] animate-in zoom-in-95 duration-200">
            <div className={`absolute top-0 left-0 w-full h-2 ${isSettled ? "bg-[#00ff66]" : "bg-[#ff3333]"} border-b-4 border-black`} />

            {!isLoading && !isSettled && (
              <button
                onClick={() => {
                  setIsOpen(false);
                  setError(null);
                  setStatusMessage(null);
                }}
                className="absolute top-4 right-4 text-black hover:bg-[#ff3333] hover:text-white border-2 border-black transition-colors z-50 p-1 shadow-[2px_2px_0_0_#000]"
                title="Close"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}

            {isSettled ? (
              <div className="py-6 space-y-4">
                <div className="w-16 h-16 bg-[#00ff66] border-4 border-black flex items-center justify-center mx-auto shadow-[4px_4px_0_0_#000]">
                  <svg className="w-9 h-9 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <h2 className="text-black font-black uppercase text-2xl tracking-tight bg-[#00ff66] p-2 border-4 border-black shadow-[4px_4px_0_0_#000]">
                  DEBT CLEARED
                </h2>
                <p className="text-xs font-black uppercase tracking-wider text-black">
                  {statusMessage || "Updating your accountability ledger..."}
                </p>
              </div>
            ) : (
              <>
                <div className="py-4 px-2 text-center mb-2">
                  <span className="inline-block bg-[#ff3333] text-white font-black text-xs uppercase px-2.5 py-1 border-2 border-black tracking-widest shadow-[2px_2px_0_0_#000] mb-3">
                    Accountability Breach
                  </span>
                  <h2 className="text-black font-black uppercase text-2xl sm:text-3xl leading-snug tracking-tighter bg-[#ffcc00] p-2 border-4 border-black shadow-[4px_4px_0_0_#000]">
                    THE CODE IS BROKEN
                  </h2>
                </div>

                <p className="text-black font-bold text-xs sm:text-sm mb-5 bg-white border-2 border-black p-3.5 shadow-[2px_2px_0_0_#000] text-left leading-relaxed">
                  You pledged a stake on your algorithmic skills and missed the deadline. Settle your balance to lift your lockout and start new challenges.
                </p>

                <div className="bg-white border-4 border-black p-3.5 mb-5 shadow-[4px_4px_0_0_#000]">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-black uppercase tracking-widest text-xs font-black">Penalty Due</span>
                    <span className="text-black font-mono font-black text-2xl">
                      ${(amountCents / 100).toFixed(2)}{" "}
                      <span className="text-xs font-sans text-gray-600">USD</span>
                    </span>
                  </div>
                  <div className="text-right text-[11px] font-bold text-gray-600 mt-1">
                    Converted to your local currency at live FX rate at checkout
                  </div>
                </div>

                {error && (
                  <div className="text-xs font-black uppercase text-white bg-[#ff3333] p-3 border-2 border-black shadow-[3px_3px_0_0_#000] mb-4 text-left">
                    ⚠️ {error}
                  </div>
                )}

                {statusMessage && isLoading && (
                  <div className="text-xs font-black uppercase text-black bg-[#ffcc00] p-3 border-2 border-black shadow-[3px_3px_0_0_#000] mb-4">
                    {statusMessage}
                  </div>
                )}

                <div className="space-y-3 text-left">
                  <button
                    onClick={handleRazorpay}
                    disabled={isLoading}
                    className="nb-btn nb-btn-danger w-full py-4 text-white text-sm sm:text-base font-black uppercase tracking-widest shadow-[4px_4px_0_0_#000] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0_0_#000] disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {isLoading ? (
                      <>
                        <div className="w-5 h-5 border-2 border-white border-t-transparent animate-spin rounded-full" />
                        <span>PROCESSING CHECKOUT...</span>
                      </>
                    ) : (
                      <span>⚡ PAY VIA RAZORPAY (UPI / CARD)</span>
                    )}
                  </button>
                  <p className="text-[11px] text-gray-600 font-bold uppercase tracking-wider text-center">
                    Supports UPI QR, Cards, Netbanking &amp; Wallets via Razorpay.
                  </p>
                </div>
              </>
            )}
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
