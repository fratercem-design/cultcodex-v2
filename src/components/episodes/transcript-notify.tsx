"use client";

import { useState } from "react";

interface TranscriptNotifyProps {
  episodeSlug: string;
}

export function TranscriptNotify({ episodeSlug }: TranscriptNotifyProps) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email || status === "loading" || status === "success") return;
    setStatus("loading");
    setMessage("");

    try {
      const res = await fetch(`/api/episodes/${episodeSlug}/notify-transcript`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (res.ok) {
        setStatus("success");
        setMessage("We'll notify you when the transcript drops.");
        setEmail("");
      } else if (res.status === 409) {
        setStatus("success");
        setMessage("You're already on the list for this episode.");
      } else {
        setStatus("error");
        setMessage("Something went wrong. Try again.");
      }
    } catch {
      setStatus("error");
      setMessage("Network error. Try again.");
    }
  }

  return (
    <div className="mt-3 space-y-2">
      <p className="text-xl font-bold text-ink">Notify when ready</p>
<form onSubmit={handleSubmit} className="flex flex-col gap-2 sm:flex-row">
        <input
          type="email"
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
          className="press-btn press-btn-sm bg-press-ink text-white hover:bg-press-blue disabled:opacity-50 whitespace-nowrap"
        >
          {status === "loading" ? "…" : status === "success" ? "✓ Noted" : "Notify me"}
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
