"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

/**
 * The home page's "Gospel of Psyche's Nightmares" offer. The canvas shows a
 * single button; the offer needs a name and an email, so the button opens
 * the two fields in place. Posts to the same endpoint as <GiftSignup>.
 */
export function GospelSignup({ source = "gift:gospel" }: { source?: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  if (!open) {
    return (
      <button type="button" className="cx-btn cx-btn-ink" style={{ marginTop: "auto" }} onClick={() => setOpen(true)}>
        Claim the Gospel
      </button>
    );
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "loading" || status === "success") return;
    const form = new FormData(e.currentTarget);
    const name = String(form.get("name") ?? "").trim();
    const email = String(form.get("email") ?? "").trim();
    if (!name || !email) {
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
        body: JSON.stringify({ name, email, source }),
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
    <form onSubmit={submit} style={{ marginTop: "auto", display: "flex", flexDirection: "column", gap: 10, width: "100%" }}>
      <label className="cx-label" htmlFor="gospel-name">Your name</label>
      <input id="gospel-name" name="name" autoComplete="given-name" className="cx-input cx-input-sm" disabled={busy} required />
      <label className="cx-label" htmlFor="gospel-email">Email</label>
      <input id="gospel-email" name="email" type="email" autoComplete="email" className="cx-input cx-input-sm" disabled={busy} required />
      <button type="submit" className="cx-btn cx-btn-ink" disabled={busy} style={{ alignSelf: "flex-start" }}>
        {status === "loading" ? "Sending" : "Send me the Gospel"}
      </button>
      <p role="status" aria-live="polite" className="cx-small" style={{ margin: 0, minHeight: "1.5em" }}>
        {message}
      </p>
    </form>
  );
}
