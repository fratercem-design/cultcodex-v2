"use client";

import { useState } from "react";

interface EmailCaptureProps {
  /** Eyebrow label above the heading. */
  eyebrow?: string;
  heading?: string;
  subheading?: string;
  /** Where the lead was captured — stored for future segmentation context. */
  source?: string;
  className?: string;
  /** Compact inline variant for use inside hero sections — no card border/background. */
  compact?: boolean;
}

/**
 * EmailCapture — lightweight lead-capture form that posts to /api/subscribe
 * (the existing Subscriber store). Used to build the email list on
 * high-intent surfaces (homepage, gated previews).
 */
export function EmailCapture({
  eyebrow = "Signal intercept",
  heading = "Get the decoded layer in your inbox each week.",
  subheading = "One transmission per week: the behavioral pattern that surfaced most, a recurring voice you've missed, and what the Oracle flagged — synthesized from the archive, not a recap.",
  source,
  className = "",
  compact = false,
}: EmailCaptureProps) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email || status === "loading" || status === "success") return;
    setStatus("loading");
    setMessage("");

    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, source }),
      });
      if (res.ok) {
        setStatus("success");
        setMessage("Check your inbox and click the link to confirm.");
        setEmail("");
      } else {
        setStatus("error");
        setMessage("Something went wrong. Try again.");
      }
    } catch {
      setStatus("error");
      setMessage("Network error. Try again.");
    }
  }

  if (compact) {
    return (
      <div className={`flex flex-col items-center gap-2 ${className}`}>
        <p className="font-mono text-[12px] text-text-muted uppercase">
          Weekly signal drop — free
        </p>
        <form onSubmit={handleSubmit} className="flex w-full max-w-sm flex-col gap-2 sm:flex-row">
          <input
            type="email"
            aria-label="Email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="your@email.com"
            required
            disabled={status === "loading" || status === "success"}
            className="press-input flex-1 backdrop-blur-sm disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={status === "loading" || status === "success"}
            className="press-btn bg-press-ink text-white hover:bg-press-blue disabled:opacity-50 whitespace-nowrap"
          >
            {status === "loading" ? "…" : status === "success" ? "✓ Check your inbox" : "Get the signal"}
          </button>
        </form>
        {message && (
          <p className={`font-mono text-[12px] ${status === "success" ? "text-accent-gold-text" : "text-red-400"}`}>
            {message}
          </p>
        )}
      </div>
    );
  }

  return (
    <div
      className={`rounded-[20px] bg-press-pale p-6 sm:p-8 space-y-4 ${className}`}
    >
      <p className="font-mono text-[12px] uppercase text-accent-gold-text">
        {eyebrow}
      </p>
      <p className="font-display text-xl font-bold text-text-primary">{heading}</p>
      <p className="max-w-md font-mono text-xs text-text-muted">{subheading}</p>

      <form onSubmit={handleSubmit} className="flex max-w-md flex-col gap-2 sm:flex-row">
        <input
          type="email"
          aria-label="Email address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="your@email.com"
          required
          disabled={status === "loading" || status === "success"}
          className="press-input flex-1 disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={status === "loading" || status === "success"}
          className="press-btn bg-press-ink text-white hover:bg-press-blue disabled:opacity-50 whitespace-nowrap"
        >
          {status === "loading" ? "…" : status === "success" ? "✓ Check your inbox" : "Get the signal"}
        </button>
      </form>

      {message && (
        <p
          className={`font-mono text-xs ${status === "success" ? "text-accent-gold-text" : "text-red-400"}`}
        >
          {message}
        </p>
      )}
    </div>
  );
}
