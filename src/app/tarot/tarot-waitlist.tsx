"use client";

import { useState } from "react";
import Link from "next/link";
import { PageHero } from "@/components/ui/page-hero";

const CARD_PREVIEWS = [
  { name: "The Oracle", type: "Major Arcana", desc: "Distilled pattern recognition. Sees before being seen." },
  { name: "The Manipulator", type: "Shadow Court", desc: "Charm as weapon. Every move calculated." },
  { name: "The Empath", type: "Voice suit", desc: "Absorbs what others cannot hold." },
  { name: "Transmission I", type: "Minor Arcana", desc: "First contact. The signal that changes everything." },
  { name: "The Cipher", type: "Major Arcana", desc: "Hidden architecture beneath the words." },
  { name: "Dark Night", type: "Threshold", desc: "Ego dissolution as initiation." },
];

export function TarotWaitlist({ episodeCount }: { episodeCount: string }) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [msg, setMsg] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim() || state === "loading" || state === "done") return;
    setState("loading");
    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), source: "tarot-waitlist" }),
      });
      if (res.ok) {
        setState("done");
        setMsg("Check your inbox and click the link to confirm.");
      } else {
        setState("error");
        setMsg("Something broke. Try again.");
        setTimeout(() => setState("idle"), 3000);
      }
    } catch {
      setState("error");
      setMsg("Network error. Try again.");
      setTimeout(() => setState("idle"), 3000);
    }
  }

  return (
    <>
      <PageHero
        tone="myth"
        title="The Cult of Psyche tarot deck"
        subtitle={`80 cards. Every major archetype, psychological pattern and recurring force from ${episodeCount} episodes, distilled into a physical oracle.`}
      />

      <div className="mx-auto max-w-7xl px-5 pb-24 pt-14">
        <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <section className="on-dark rounded-[20px] bg-press-ink p-8 text-white">
            <h2 className="text-[44px]">Pull a reading now</h2>
            <p className="mb-7 mt-4 max-w-[48ch] text-lg leading-normal">
              All 80 cards are online. Draw one card, a three-card triad, or the full five-position spread,
              each written from the archive.
            </p>
            <Link href="/tarot/oracle" className="press-btn bg-press-yellow text-press-ink">
              Draw your cards
            </Link>
          </section>
          <section className="rounded-[20px] bg-press-pale p-8 text-press-ink">
            <h2 className="text-[34px]">Want words, not cards?</h2>
            <p className="mt-4 text-lg leading-normal">
              <Link href="/oracle" className="font-bold underline underline-offset-4">
                Ask the AI Oracle
              </Link>
              . It searches every transcript and cites the exact episode. The tarot reads the same archive
              through its symbols.
            </p>
          </section>
        </div>

        <section aria-labelledby="deck-heading" className="mt-20">
          <h2 id="deck-heading" className="heading-2">
            What is in the deck
          </h2>
          <p className="mt-4 max-w-[60ch] text-lg leading-normal text-ink-2">
            22 Major Arcana, four suits and 14 court cards. Each card carries original art and a written
            transmission from the Codex. Physical and digital editions are planned.
          </p>
          <ul className="mt-9 grid gap-x-10 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
            {CARD_PREVIEWS.map((card) => (
              <li key={card.name} className="border-t-3 border-ink pt-4">
                <h3 className="font-gothic text-[34px] font-semibold leading-none">{card.name}</h3>
                <p className="mt-2 font-semibold">{card.type}</p>
                <p className="mt-1 text-lg leading-snug text-ink-2">{card.desc}</p>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="waitlist-heading" className="mt-20 rounded-[20px] bg-press-yellow p-8 text-press-ink sm:p-10">
          <h2 id="waitlist-heading" className="text-[44px]">
            Join the waitlist
          </h2>
          <p className="mt-3 text-lg">First to know, first access, and founding supporter pricing.</p>
          {state === "done" ? (
            <p role="status" className="mt-6 text-lg font-bold">
              {msg}
            </p>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6">
              <label htmlFor="waitlist-email" className="mb-2 block font-semibold">
                Your email
              </label>
              <div className="flex max-w-2xl flex-wrap gap-3">
                <input
                  id="waitlist-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="press-field flex-1 basis-64"
                />
                <button
                  type="submit"
                  disabled={state === "loading"}
                  className="press-btn min-h-16! bg-press-ink text-white disabled:opacity-70"
                >
                  {state === "loading" ? "Sending" : "Notify me"}
                </button>
              </div>
              {state === "error" && (
                <p role="alert" className="mt-3 font-bold">
                  {msg}
                </p>
              )}
            </form>
          )}
          <p className="mt-4 text-[17px]">One email when the deck is ready. Nothing else.</p>
        </section>
      </div>
    </>
  );
}
