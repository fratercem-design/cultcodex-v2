"use client";

import { useState } from "react";
import Link from "next/link";

interface SubscriptionCTAProps {
  variant?: "inline" | "card";
}

export function SubscriptionCTA({ variant = "card" }: SubscriptionCTAProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubscribe() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tier: "access" }),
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

  if (variant === "inline") {
    return (
      <button
        onClick={handleSubscribe}
        disabled={loading}
        className="press-btn bg-press-ink text-white hover:bg-press-blue gap-2 disabled:opacity-50"
      >
        {loading ? "Redirecting..." : "Become Initiate+ — $10/month"}
      </button>
    );
  }

  return (
    <div className="rounded-[20px] bg-press-pale p-6 sm:p-8 space-y-3">
      <h3 className="font-display text-xl font-bold">
        Observers see the surface.
      </h3>
      <p className="font-mono text-xs text-text-muted leading-relaxed max-w-sm">
        Initiates see everything underneath — Decode Mode, the Oracle,
        and the intelligence layer. $10/month.
      </p>
      <div className="flex flex-wrap gap-3 pt-1">
        <button
          onClick={handleSubscribe}
          disabled={loading}
          className="press-btn bg-press-ink text-white hover:bg-press-blue gap-2 disabled:opacity-50"
        >
          {loading ? "Redirecting..." : "Become Initiate+ — $10/mo →"}
        </button>
        <Link
          href="/premium"
          className="press-btn press-btn-sm border-2 border-ink text-ink hover:bg-press-pale gap-2"
        >
          Compare tiers
        </Link>
      </div>
      {error && <p className="font-mono text-[12px] text-red-400">{error}</p>}
      <p className="font-mono text-[12px] text-text-muted">
        Cancel anytime · Instant access
      </p>
    </div>
  );
}
