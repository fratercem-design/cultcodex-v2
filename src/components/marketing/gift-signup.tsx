"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface GiftSignupProps {
  source?: string;
  className?: string;
}

/**
 * GiftSignup — lead magnet. Captures name + email in exchange for the free
 * "Gospel of Psyche's Nightmares" PDF, enrolling the visitor as a free Initiate.
 * Posts to /api/initiate, then routes to the confirmation/download page.
 */
export function GiftSignup({ source = "gift:gospel", className = "" }: GiftSignupProps) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (status === "loading" || status === "success") return;
    if (!name.trim() || !email.trim()) {
      setStatus("error");
      setMessage("Enter your name and email to receive the Gospel.");
      return;
    }
    setStatus("loading");
    setMessage("");
    try {
      const res = await fetch("/api/initiate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), email: email.trim(), source }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (res.ok && data.ok) {
        setStatus("success");
        router.push("/gift/gospel?welcome=1");
      } else {
        setStatus("error");
        setMessage(data.error ?? "Something went wrong. Try again.");
      }
    } catch {
      setStatus("error");
      setMessage("Network error. Try again.");
    }
  }

  const busy = status === "loading" || status === "success";

  return (
    <div className={`w-full rounded-[20px] border-3 border-press-ink bg-white px-7 py-9 text-press-ink sm:px-8 ${className}`}>
      <h2 className="text-[52px] leading-[0.95]">The Gospel of Psyche&rsquo;s Nightmares</h2>
      <p className="mt-4 text-lg leading-relaxed">
        A dark scripture from the edge of the archive, free by email. You also join as a free Initiate. No card needed,
        and you can unsubscribe any time.
      </p>

      <form onSubmit={handleSubmit} className="mt-5 grid gap-3 sm:grid-cols-2">
        <label className="grid gap-1.5 text-base font-bold">
          Your name
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="name"
            required
            disabled={busy}
            className="press-field h-13 w-full px-4 text-lg disabled:opacity-50"
          />
        </label>
        <label className="grid gap-1.5 text-base font-bold">
          Email address
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            required
            disabled={busy}
            className="press-field h-13 w-full px-4 text-lg disabled:opacity-50"
          />
        </label>
        <button
          type="submit"
          disabled={busy}
          className="press-btn mt-1 bg-press-ink text-white hover:bg-press-blue disabled:opacity-60 sm:justify-self-start"
        >
          {status === "loading" ? "Sending" : status === "success" ? "Opening the Gospel" : "Claim the Gospel"}
        </button>
      </form>
      {status === "error" && message && (
        <p role="alert" className="mt-3 text-base font-semibold text-error">
          {message}
        </p>
      )}
    </div>
  );
}
