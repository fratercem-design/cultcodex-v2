"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { usePremiumStatus } from "@/components/subscription/premium-status-provider";
import type { BillingInterval, TierSlug } from "@/lib/subscription-tiers";

export interface MembershipTier {
  slug: TierSlug;
  anchor: string;
  name: string;
  role: string;
  line: string;
  cta: string;
  priceMonthly: number;
  priceAnnual: number;
  features: string[];
  colors: { bg: string; ink: string; btn: string; btnInk: string };
}

/**
 * The Join page's two tiers with one Monthly / Annual switch (redesign
 * canvas). Checkout is the same flow as <TierCheckoutButton>: sign in first if
 * needed, then POST the tier and interval to /api/stripe/checkout.
 */
export function MembershipCards({ tiers, freeQuestions }: { tiers: MembershipTier[]; freeQuestions: number }) {
  const router = useRouter();
  const { loading, activeTier, signedIn } = usePremiumStatus();
  // Annual stays the default, as on the old page: annual cash up front and
  // lower churn were judged worth the discount.
  const [interval, setInterval] = useState<BillingInterval>("year");
  const [busy, setBusy] = useState<TierSlug | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function checkout(tier: TierSlug) {
    if (!loading && !signedIn) {
      router.push(`/auth/signin?callbackUrl=${encodeURIComponent("/premium")}`);
      return;
    }
    setBusy(tier);
    setError(null);
    try {
      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tier, interval }),
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (data.url) {
        // Stripe's hosted checkout is another origin, so a full navigation.
        window.location.assign(data.url);
        return;
      }
      setError(data.error || "Checkout couldn’t start. Try again.");
    } catch {
      setError("Network error. Try again.");
    }
    setBusy(null);
  }

  return (
    <>
      <div role="group" aria-label="Billing" style={{ alignSelf: "flex-start", display: "flex", gap: 4, padding: 4, border: "3px solid #14143a", borderRadius: 12 }}>
        {(["month", "year"] as const).map((v) => {
          const on = interval === v;
          return (
            <button
              key={v}
              type="button"
              aria-pressed={on}
              onClick={() => setInterval(v)}
              style={{ minHeight: 46, padding: "0 22px", border: 0, borderRadius: 7, background: on ? "#14143a" : "transparent", color: on ? "#ffffff" : "#14143a", font: "700 18px var(--cx-font-body)", cursor: "pointer" }}
            >
              {v === "month" ? "Monthly" : "Annual"}
            </button>
          );
        })}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(400px, 100%), 1fr))", gap: 24 }}>
        {tiers.map((t) => {
          const year = interval === "year";
          const saves = t.priceMonthly * 12 - t.priceAnnual;
          const current = !loading && activeTier === t.slug;
          const onDark = t.colors.ink === "#ffffff";
          return (
            <section
              key={t.slug}
              id={t.anchor}
              aria-labelledby={`tier-${t.slug}`}
              className={onDark ? "cx-panel cx-on-dark" : "cx-panel"}
              style={{ scrollMarginTop: 24, background: t.colors.bg, color: t.colors.ink, padding: "clamp(24px, 3.4vw, 44px)", display: "flex", flexDirection: "column", gap: 22 }}
            >
              <h2 id={`tier-${t.slug}`} className="cx-display" style={{ fontSize: 64 }}>{t.name}</h2>
              <p style={{ margin: 0, fontSize: 20, lineHeight: 1.45 }}>{t.line}</p>
              <p style={{ margin: 0, display: "flex", flexWrap: "wrap", alignItems: "baseline", gap: "4px 14px" }}>
                <span className="cx-display" style={{ fontSize: 84, lineHeight: 0.9 }}>${year ? t.priceAnnual : t.priceMonthly}</span>
                <span style={{ fontSize: 19, fontWeight: 600 }}>{year ? `a year, saves $${saves}` : "a month"}</span>
              </p>
              {current ? (
                <p style={{ margin: 0, minHeight: 58, display: "flex", alignItems: "center", justifyContent: "center", borderRadius: 10, border: `3px solid ${t.colors.ink}`, fontSize: 20, fontWeight: 700 }}>
                  Your current membership
                </p>
              ) : (
                <button
                  type="button"
                  onClick={() => checkout(t.slug)}
                  disabled={busy !== null}
                  style={{ minHeight: 58, border: 0, borderRadius: 10, background: t.colors.btn, color: t.colors.btnInk, font: "700 20px var(--cx-font-body)", cursor: "pointer", opacity: busy && busy !== t.slug ? 0.6 : 1 }}
                >
                  {busy === t.slug ? "Opening checkout" : !loading && !signedIn ? `Sign in to ${t.cta.charAt(0).toLowerCase()}${t.cta.slice(1)}` : t.cta}
                </button>
              )}
              <ul style={{ margin: 0, padding: 0, listStyle: "none", display: "flex", flexDirection: "column" }}>
                {t.features.map((f) => (
                  <li key={f} style={{ padding: "13px 0", borderTop: `1px solid ${t.colors.ink}`, fontSize: 18, lineHeight: 1.45 }}>{f}</li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
      {error ? (
        <p role="alert" style={{ margin: 0, fontSize: 18, fontWeight: 600, color: "#a3261b" }}>{error}</p>
      ) : null}
      <p style={{ margin: 0, fontSize: 19, lineHeight: 1.5 }}>
        Cancel any time. Instant access, no contracts. Not ready?{" "}
        <Link href="/oracle" style={{ fontWeight: 700, textUnderlineOffset: 4 }}>Ask the Oracle {freeQuestions} free questions</Link>
      </p>
    </>
  );
}
