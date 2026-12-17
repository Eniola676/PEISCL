import { useEffect, useState } from "react";
import type { Course } from "../data/courses";

/**
 * Whether online payment is switched on (PAYSTACK_ENABLED and a secret key in
 * Vercel). Fetched once per page load and shared by every Pay button.
 */
let cached: Promise<boolean> | null = null;

const fetchPaymentsEnabled = () => {
  if (!cached) {
    cached = fetch("/api/paystack/status")
      .then((r) => (r.ok ? r.json() : { enabled: false }))
      .then((d: { enabled?: boolean }) => d.enabled === true)
      .catch(() => false);
  }
  return cached;
};

export const usePaymentsEnabled = () => {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    let active = true;
    fetchPaymentsEnabled().then((value) => {
      if (active) setEnabled(value);
    });
    return () => {
      active = false;
    };
  }, []);

  return enabled;
};

/** True when this course can be paid for online right now. */
export const useCanPayOnline = (course?: Course) => {
  const enabled = usePaymentsEnabled();
  return enabled && Boolean(course && course.priceNgn > 0);
};

/** Starts a Paystack checkout and returns the hosted payment page URL. */
export const startCheckout = async (details: {
  courseSlug: string;
  name: string;
  email: string;
  consent: boolean;
}): Promise<string> => {
  const response = await fetch("/api/paystack/initialize", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(details),
  });

  const data = (await response.json().catch(() => ({}))) as {
    authorizationUrl?: string;
    error?: string;
  };

  if (!response.ok || !data.authorizationUrl) {
    throw new Error(data.error || "Could not start the payment");
  }

  return data.authorizationUrl;
};
