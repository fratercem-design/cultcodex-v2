"use client";

import { useRef, useState } from "react";
import { KIT_PLANS, formatPlanPrice, type KitPlanId } from "@/lib/kit/sample-kit";

export function KitPricing() {
  const [selected, setSelected] = useState<KitPlanId | null>(null);
  const [email, setEmail] = useState("");
  const [replayUrl, setReplayUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const plan = KIT_PLANS.find((p) => p.id === selected);

  function choose(id: KitPlanId) {
    setSelected(id);
    setError(null);
    // Wait for the form to render before scrolling to it.
    requestAnimationFrame(() => formRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selected || loading) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/kit/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan: selected, email, replayUrl }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.url) {
        window.location.href = data.url;
        return;
      }
      setError(data.error ?? "Could not start checkout. Try again.");
    } catch {
      setError("Network error. Check your connection and try again.");
    }
    setLoading(false);
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-3">
        {KIT_PLANS.map((p) => (
          <div
            key={p.id}
            className={`flex flex-col rounded-[20px] p-6 ${p.highlight ? "bg-press-yellow" : "bg-white"}`}
          >
            {p.highlight && (
              <p className="mb-2 text-[17px] font-semibold">
                Most streamers pick this
              </p>
            )}
            <p className="font-display text-xl font-bold text-text-primary">{p.name}</p>
            <p className="mt-1 font-serif text-3xl font-black text-text-primary">{formatPlanPrice(p)}</p>
            <p className="mt-1 text-sm text-text-muted">{p.tagline}</p>
            <ul className="mt-4 flex-1 space-y-2 text-sm text-text-primary">
              {p.features.map((f) => (
                <li key={f} className="flex gap-2">
                  <span>{f}</span>
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => choose(p.id)}
              aria-pressed={selected === p.id}
              className={`press-btn mt-5 ${p.highlight || selected === p.id ? "bg-press-ink text-white" : "border-2 border-ink hover:bg-press-pale"}`}
            >
              {selected === p.id ? "Selected" : `Choose ${p.name}`}
            </button>
          </div>
        ))}
      </div>

      {plan && (
        <form
          ref={formRef}
          onSubmit={handleSubmit}
          className="rounded-[20px] bg-press-pale p-6 sm:p-8 space-y-4"
        >
          <p className="font-display font-bold text-text-primary">
            {plan.name} · {formatPlanPrice(plan)}
          </p>
          <label className="block space-y-1">
            <span className="font-mono text-xs uppercase text-text-muted">Your email</span>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="press-input w-full"
            />
          </label>
          <label className="block space-y-1">
            <span className="font-mono text-xs uppercase text-text-muted">
              {plan.interval === "month" ? "Link to your first replay" : "Link to your replay"}
            </span>
            <input
              type="url"
              required
              inputMode="url"
              value={replayUrl}
              onChange={(e) => setReplayUrl(e.target.value)}
              placeholder="https://youtube.com/live/..."
              className="press-input w-full"
            />
          </label>
          {error && (
            <p role="alert" className="text-sm text-accent-crimson-text">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-md bg-accent-gold px-5 py-3 font-display font-bold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
          >
            {loading ? "Opening checkout…" : "Continue to secure checkout"}
          </button>
          <p className="font-mono text-[11px] text-text-muted">
            Payment by Stripe.{plan.interval === "month" ? " Cancel anytime." : ""}
          </p>
        </form>
      )}
    </div>
  );
}
