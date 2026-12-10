export interface RazorpayPaymentResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

interface RazorpayCheckoutConfig {
  key: string;
  amount: number | string;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  handler: (response: RazorpayPaymentResponse) => void | Promise<void>;
  prefill?: {
    name?: string;
    email?: string;
  };
  theme?: {
    color?: string;
  };
  modal?: {
    ondismiss?: () => void;
  };
}

interface RazorpayInstance {
  open: () => void;
}

type RazorpayConstructor = new (options: RazorpayCheckoutConfig) => RazorpayInstance;

declare global {
  interface Window {
    Razorpay?: RazorpayConstructor;
  }
}

/** Dynamically loads the Razorpay Standard Checkout script in the browser. */
export function loadRazorpay(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window === "undefined") {
      resolve(false);
      return;
    }

    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const existingScript = document.querySelector<HTMLScriptElement>(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
    );

    if (existingScript) {
      if (window.Razorpay) {
        resolve(true);
        return;
      }
      existingScript.addEventListener("load", () => resolve(Boolean(window.Razorpay)), { once: true });
      existingScript.addEventListener("error", () => resolve(false), { once: true });
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => {
      resolve(true);
    };
    script.onerror = () => {
      console.error("Failed to load Razorpay SDK");
      resolve(false);
    };

    document.body.appendChild(script);
  });
}

/** Opens the Razorpay Standard Checkout modal with StrictCode branding. */
export function openRazorpayModal({
  keyId,
  amount,
  currency,
  orderId,
  description,
  prefillEmail,
  onSuccess,
  onDismiss,
}: {
  keyId: string;
  amount: number | string;
  currency: string;
  orderId: string;
  description: string;
  prefillEmail?: string;
  onSuccess: (response: RazorpayPaymentResponse) => void | Promise<void>;
  onDismiss?: () => void;
}) {
  if (!window.Razorpay) {
    throw new Error("Razorpay SDK is not loaded");
  }

  const rzp = new window.Razorpay({
    key: keyId,
    amount,
    currency,
    name: "StrictCode",
    description,
    order_id: orderId,
    handler: onSuccess,
    prefill: {
      name: "StrictCode User",
      ...(prefillEmail ? { email: prefillEmail } : {}),
    },
    theme: {
      color: "#000000",
    },
    modal: {
      ondismiss: onDismiss,
    },
  });

  rzp.open();
}
