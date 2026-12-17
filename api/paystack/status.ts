import type { VercelRequest, VercelResponse } from "@vercel/node";
import { guardMethod } from "../_lib/http.js";

/**
 * Tells the site whether to show Pay buttons. Reports a single boolean and
 * never the key itself. Per-course pricing is checked in the browser from
 * the course data, and again in /api/paystack/initialize.
 */
export default function handler(req: VercelRequest, res: VercelResponse) {
  if (guardMethod(req, res, "GET")) return;

  const enabled =
    process.env.PAYSTACK_ENABLED === "true" && Boolean(process.env.PAYSTACK_SECRET_KEY);

  res.setHeader("Cache-Control", "public, max-age=60");
  res.status(200).json({ enabled });
}
