import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CheckCircle2, Clock, XCircle } from "lucide-react";
import { formatPrice } from "../data/courses";
import { Button } from "../components/ui/button";

type Result =
  | { state: "loading" }
  | { state: "success"; courseTitle: string; amountNgn: number; reference: string }
  | { state: "pending"; reference: string }
  | { state: "failed"; reference?: string };

/** Paystack redirects here after checkout with ?reference=... (and ?trxref=...). */
export const PaymentCompletePage = () => {
  const [params] = useSearchParams();
  const reference = params.get("reference") || params.get("trxref") || "";
  const [result, setResult] = useState<Result>({ state: "loading" });

  useEffect(() => {
    if (!reference) {
      setResult({ state: "failed" });
      return;
    }

    let active = true;
    fetch(`/api/paystack/verify?reference=${encodeURIComponent(reference)}`)
      .then((r) => r.json())
      .then((d: { success?: boolean; status?: string; courseTitle?: string; amountNgn?: number }) => {
        if (!active) return;
        if (d.success && d.status === "success") {
          setResult({
            state: "success",
            courseTitle: d.courseTitle || "",
            amountNgn: d.amountNgn || 0,
            reference,
          });
        } else if (d.success && (d.status === "pending" || d.status === "ongoing")) {
          setResult({ state: "pending", reference });
        } else {
          setResult({ state: "failed", reference });
        }
      })
      .catch(() => active && setResult({ state: "pending", reference }));

    return () => {
      active = false;
    };
  }, [reference]);

  return (
    <div className="min-h-screen bg-mint pt-32 pb-24">
      <div className="max-w-xl mx-auto px-6 sm:px-8">
        <div className="bg-white rounded-3xl p-8 sm:p-12 text-center shadow-xl">
          {result.state === "loading" && (
            <>
              <h1 className="text-3xl font-semibold tracking-tight mb-3">Checking your payment…</h1>
              <p className="text-gray-600">This only takes a moment.</p>
            </>
          )}

          {result.state === "success" && (
            <>
              <CheckCircle2 className="w-16 h-16 text-emerald-500 mx-auto mb-6" />
              <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight mb-3">
                Payment received
              </h1>
              <p className="text-lg text-gray-600 mb-6">
                {result.amountNgn > 0 && <>{formatPrice(result.amountNgn)} </>}
                {result.courseTitle ? <>for {result.courseTitle}. </> : null}
                Paystack has emailed your receipt, and our team will contact you on WhatsApp
                with your start date.
              </p>
              <p className="text-sm text-gray-500 mb-8">Reference: {result.reference}</p>
            </>
          )}

          {result.state === "pending" && (
            <>
              <Clock className="w-16 h-16 text-amber-500 mx-auto mb-6" />
              <h1 className="text-3xl font-semibold tracking-tight mb-3">Payment processing</h1>
              <p className="text-lg text-gray-600 mb-6">
                We haven't had confirmation from Paystack yet. If you were charged, you'll get a
                receipt by email shortly. Questions? Call 08097545740.
              </p>
              <p className="text-sm text-gray-500 mb-8">Reference: {result.reference}</p>
            </>
          )}

          {result.state === "failed" && (
            <>
              <XCircle className="w-16 h-16 text-red-500 mx-auto mb-6" />
              <h1 className="text-3xl font-semibold tracking-tight mb-3">Payment not completed</h1>
              <p className="text-lg text-gray-600 mb-6">
                No money was taken. You can try again from the course page, or call us on
                08097545740.
              </p>
              {result.reference && (
                <p className="text-sm text-gray-500 mb-8">Reference: {result.reference}</p>
              )}
            </>
          )}

          {result.state !== "loading" && (
            <Button asChild size="lg" className="w-full">
              <Link to="/courses">Back to courses</Link>
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};
