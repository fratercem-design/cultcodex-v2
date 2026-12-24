"use client";

import { useState } from "react";
import type { TierSlug, BillingInterval } from "@/lib/subscription-tiers";

interface TierCheckoutButtonProps {
  tier: TierSlug;
  /** Identity label used to build the CTA copy (e.g. "Initiate", "Oracle"). */
  role: string;
  priceMonthly: number;
  priceAnnual: number;
  /** Set true if the user isn't signed in — button routes to sign-in first. */
  requireSignIn?: boolean;
  /** Override the leading verb in the CTA (defaults to "Become"). */
  verb?: string;
}

/**
 * TierCheckoutButton — billing-interval toggle + Stripe Checkout launcher.
 * Posts the chosen tier and interval to /api/stripe/checkout and follows the
 * returned hosted-checkout URL. If the user isn't signed in, hops to
 * /auth/signin first so the flow resumes on /premium afterwards.
 */
export function TierCheckoutButton({
  tier,
  role,
  priceMonthly,
  priceAnnual,
  requireSignIn = false,
  verb = "Become",
}: TierCheckoutButtonProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Annual is default-selected: annual cash up front + churn insurance beat
  // the discount cost. Monthly stays one tap away.
  const [interval, setInterval] = useState<BillingInterval>("year");

  const annualSaving = priceMonthly * 12 - priceAnnual;
  const displayPrice = interval === "year" ? `$${priceAnnual}/yr` : `$${priceMonthly}/mo`;

  async function handleClick() {
    if (requireSignIn) {
      const ret = encodeURIComponent("/premium");
      window.location.href = `/auth/signin?callbackUrl=${ret}`;
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tier, interval }),
      });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        setError(data.error || "Failed to start checkout");
        setLoading(false);
      }
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  }

  return (
    <div className="space-y-3">
      <div role="group" aria-label="Billing" className="flex gap-1 rounded-xl border-3 border-current p-1">
        {(["month", "year"] as const).map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => setInterval(value)}
            aria-pressed={interval === value}
            className="min-h-11 flex-1 rounded-[7px] px-3 text-[17px] font-bold aria-pressed:bg-press-ink aria-pressed:text-white"
          >
            {value === "month" ? "Monthly" : `Annual${annualSaving > 0 ? `, save $${annualSaving}` : ""}`}
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={handleClick}
        disabled={loading}
        className="press-btn min-h-15 w-full bg-white text-xl text-press-ink hover:bg-press-ink hover:text-white disabled:opacity-60"
      >
        {loading
          ? "Redirecting to checkout"
          : `${requireSignIn ? "Sign in to become" : verb} ${role}, ${displayPrice}`}
      </button>
      {error && (
        <p role="alert" className="rounded-[10px] bg-white px-4 py-3 text-base font-semibold text-error">
          {error}
        </p>
      )}
    </div>
  );
}
