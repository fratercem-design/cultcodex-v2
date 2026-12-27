"use client";

import { useId, useState } from "react";

type Status = "idle" | "loading" | "done" | "error";

/**
 * Email form for things that aren't open yet. `source` is stored on new
 * Subscriber rows, so each list can be told apart in /admin/leads.
 */
export function WaitlistForm({ source, action = "Tell me" }: { source: string; action?: string }) {
  const id = useId();
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (status === "loading") return;
    setStatus("loading");
    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), source }),
      });
      if (!res.ok) {
        setStatus("error");
        setMessage(res.status === 429 ? "Too many tries. Wait a minute." : "That didn’t work. Try again.");
        return;
      }
      const data = (await res.json().catch(() => ({}))) as { confirmationSent?: boolean };
      setStatus("done");
      setMessage(
        data.confirmationSent
          ? "Check your inbox and click the link to confirm."
          : "You’re already on our email list. If you never confirmed, the link is in your inbox.",
      );
    } catch {
      setStatus("error");
      setMessage("Network error. Try again.");
    }
  }

  if (status === "done") {
    return (
      <p role="status" className="text-lg font-bold">
        {message}
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit}>
      <label htmlFor={id} className="mb-2 block font-semibold">
        Your email
      </label>
      <div className="flex max-w-2xl flex-wrap gap-3">
        <input
          id={id}
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="press-field min-w-0 flex-1 basis-64 text-press-ink"
        />
        <button
          type="submit"
          disabled={status === "loading"}
          className="press-btn min-h-16! bg-press-ink text-white disabled:opacity-70"
        >
          {status === "loading" ? "Sending" : action}
        </button>
      </div>
      {status === "error" && (
        <p role="alert" className="mt-3 font-bold">
          {message}
        </p>
      )}
    </form>
  );
}
