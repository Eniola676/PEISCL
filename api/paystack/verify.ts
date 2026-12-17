import type { VercelRequest, VercelResponse } from "@vercel/node";
import { badRequest, guardMethod, serverError } from "../_lib/http.js";
import { getClientKey, isRateLimited } from "../_lib/rateLimit.js";

/**
 * Looks up a transaction after Paystack redirects the student back to
 * /payment-complete?reference=..., so the page can show the real outcome
 * instead of trusting the URL. Recording the payment is the webhook's job.
 */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (guardMethod(req, res, "GET")) return;

  if (isRateLimited(getClientKey(req), 20, 10 * 60 * 1000)) {
    return res.status(429).json({ success: false, error: "Too many requests" });
  }

  const secretKey = process.env.PAYSTACK_SECRET_KEY;
  if (!secretKey) return serverError(res, "Payment is not configured");

  const raw = req.query.reference;
  const reference = (Array.isArray(raw) ? raw[0] : raw || "").trim();
  if (!reference || !/^[A-Za-z0-9._=-]{1,100}$/.test(reference)) {
    return badRequest(res, "A valid reference is required");
  }

  try {
    const response = await fetch(
      `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
      { headers: { Authorization: `Bearer ${secretKey}` } }
    );

    const data = (await response.json()) as {
      status?: boolean;
      message?: string;
      data?: {
        status?: string;
        amount?: number;
        reference?: string;
        metadata?: { courseTitle?: string };
      };
    };

    if (!response.ok || !data.status || !data.data) {
      return res.status(404).json({ success: false, error: "Payment not found" });
    }

    // Return only what the page needs. No customer details.
    return res.status(200).json({
      success: true,
      status: data.data.status || "unknown",
      amountNgn: typeof data.data.amount === "number" ? data.data.amount / 100 : 0,
      courseTitle: data.data.metadata?.courseTitle || "",
      reference: data.data.reference || reference,
    });
  } catch (error) {
    console.error("Paystack verify error:", error);
    return serverError(res, "Could not check the payment");
  }
}
