import { useEffect, useState, FormEvent } from "react";
import { Lock } from "lucide-react";
import { Course, formatPrice } from "../data/courses";
import { startCheckout } from "../lib/payments";
import { Button } from "./ui/button";
import { ConsentCheckbox } from "./ConsentCheckbox";

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  course?: Course;
  /** Pre-fills the name when coming straight from registration. */
  defaultName?: string;
}

const inputClass =
  "w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-xl text-base focus:outline-none focus:border-purple-600 focus:ring-4 focus:ring-purple-100 transition-all";

export const PaymentModal = ({ isOpen, onClose, course, defaultName }: PaymentModalProps) => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isOpen) {
      setName(defaultName || "");
      setError("");
    }
  }, [isOpen, defaultName]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!course || !consent) return;

    setIsSubmitting(true);
    setError("");

    try {
      const url = await startCheckout({
        courseSlug: course.slug,
        name: name.trim(),
        email: email.trim(),
        consent,
      });
      // Leave for Paystack's hosted checkout. It sends the student back to
      // /payment-complete when they're done.
      window.location.assign(url);
    } catch (err) {
      console.error("Payment error:", err);
      setError(
        "We couldn't start the payment. Please try again, or reach us directly on 08097545740."
      );
      setIsSubmitting(false);
    }
  };

  if (!isOpen || !course) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-lg animate-fade-in"
        onClick={onClose}
      />

      <div className="relative bg-white rounded-3xl p-8 sm:p-12 max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-2xl animate-slide-up">
        <Button
          variant="ghost"
          size="icon"
          onClick={onClose}
          className="absolute top-6 right-6 text-3xl text-gray-500 hover:text-gray-900"
          aria-label="Close"
        >
          ×
        </Button>

        <h2 className="text-4xl font-semibold mb-3 tracking-tight">Pay for your course</h2>
        <p className="text-lg text-gray-600 mb-6">
          You'll finish payment securely on Paystack.
        </p>

        <div className="flex items-center justify-between gap-4 rounded-2xl bg-gray-50 border border-gray-200 px-5 py-4 mb-8">
          <div className="min-w-0">
            <div className="text-sm text-gray-500">Course</div>
            <div className="font-medium text-gray-900">{course.title}</div>
          </div>
          <div className="text-2xl font-semibold text-gray-900 flex-shrink-0">
            {formatPrice(course.priceNgn)}
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="mb-6">
            <label
              htmlFor="pay-name"
              className="block text-sm font-medium text-gray-900 uppercase tracking-wide mb-2"
            >
              Full Name
            </label>
            <input
              type="text"
              id="pay-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              placeholder="Your name"
              className={inputClass}
            />
          </div>

          <div className="mb-8">
            <label
              htmlFor="pay-email"
              className="block text-sm font-medium text-gray-900 uppercase tracking-wide mb-2"
            >
              Email
            </label>
            <input
              type="email"
              id="pay-email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="you@example.com"
              className={inputClass}
            />
            <small className="text-sm text-gray-500 mt-2 block">
              Paystack sends your receipt here.
            </small>
          </div>

          <div className="mb-6">
            <ConsentCheckbox
              id="payment-consent"
              checked={consent}
              onChange={setConsent}
              purpose="process my course payment through Paystack"
            />
          </div>

          {error && (
            <p className="text-sm text-red-600 mb-4" role="alert">
              {error}
            </p>
          )}

          <Button
            type="submit"
            size="lg"
            disabled={isSubmitting || !consent}
            className="w-full hover:-translate-y-1 hover:shadow-2xl"
          >
            <Lock className="w-4 h-4" />
            {isSubmitting ? "Opening Paystack..." : `Pay ${formatPrice(course.priceNgn)}`}
          </Button>
        </form>
      </div>
    </div>
  );
};
