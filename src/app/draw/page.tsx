export const dynamic = "force-dynamic";

import Link from "next/link";
import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { NOT_REMOVED_LORE } from "@/lib/lore/removed-lore";
import { PageHero } from "@/components/ui/page-hero";

export const metadata: Metadata = {
  alternates: { canonical: "/draw" },
  title: "Draw from the Deck — CultCodex",
  description:
    "Pull three cards from the archive at random — a piece of lore, a real quote, and a prophecy. Reload to draw again. The Codex decides what you needed to see.",
};

// Pick one random row of a table by counting then skipping a random offset.
// force-dynamic + a fresh offset each request = a new draw on every reload.
async function randomOf<T>(count: number, take: (skip: number) => Promise<T | null>): Promise<T | null> {
  if (count <= 0) return null;
  // Deterministic-per-request randomness: seed off the DB clock, not Math.random
  // (which is fine here — this is a server component, not the workflow sandbox).
  const skip = Math.floor(Math.random() * count);
  return take(skip);
}

async function drawLore() {
  const count = await prisma.loreEntry.count({ where: { ...NOT_REMOVED_LORE, canonStatus: "humorous" } }).catch(() => 0);
  return randomOf(count, (skip) =>
    prisma.loreEntry
      .findFirst({
        where: { ...NOT_REMOVED_LORE, canonStatus: "humorous" },
        select: { title: true, slug: true, summary: true, category: true },
        skip,
        orderBy: { id: "asc" },
      })
      .catch(() => null)
  );
}

async function drawQuote() {
  const count = await prisma.quote.count({ where: { speakerPersonId: { not: null } } }).catch(() => 0);
  return randomOf(count, (skip) =>
    prisma.quote
      .findFirst({
        where: { speakerPersonId: { not: null } },
        select: {
          text: true,
          context: true,
          speaker: { select: { displayName: true, slug: true } },
          episode: { select: { slug: true, title: true } },
        },
        skip,
        orderBy: { id: "asc" },
      })
      .catch(() => null)
  );
}

async function drawProphecy() {
  const count = await prisma.loreEntry.count({ where: { ...NOT_REMOVED_LORE, category: "prophecy" } }).catch(() => 0);
  return randomOf(count, (skip) =>
    prisma.loreEntry
      .findFirst({
        where: { ...NOT_REMOVED_LORE, category: "prophecy" },
        select: { title: true, slug: true, summary: true },
        skip,
        orderBy: { id: "asc" },
      })
      .catch(() => null)
  );
}

export default async function DrawPage() {
  const [lore, quote, prophecy] = await Promise.all([drawLore(), drawQuote(), drawProphecy()]);

  return (
    <div className="min-h-screen bg-void">
      <PageHero
        tone="myth"
        title="Draw from the Deck"
        subtitle={
          <>
            The Codex reaches into itself and pulls three cards — a fragment of
            lore, something someone actually said, and a prophecy. Reload the
            page to draw again. It always knows.
          </>
        }
      />

      <div className="mx-auto max-w-7xl px-5 py-10 space-y-5 *:max-w-2xl">
        {/* Pointer to the shared daily draw */}
        <Link
          href="/draw/today"
          className="rounded-[20px] bg-press-pale p-6 sm:p-8 group flex items-center justify-between gap-3"
        >
          <p>
            <span className="block text-xl font-bold">Today&rsquo;s draw</span>
            Want the card everyone else is seeing?
          </p>
          <span className="font-mono text-[12px] font-bold text-accent-gold-text group-hover:underline">
            See today&rsquo;s
          </span>
        </Link>

        {/* Card I — Lore */}
        <article className="rounded-[20px] bg-press-pale p-6 sm:p-8 space-y-2">
          <p className="font-mono text-[12px] uppercase text-accent-violet-text">
            I · The Lore {lore?.category ? `· ${lore.category}` : ""}
          </p>
          {lore ? (
            <Link href={`/lore/${lore.slug}`} className="group block space-y-1.5">
              <h2 className="font-display text-[34px] font-bold transition-colors text-ink group-hover:text-evidence">
                {lore.title}
              </h2>
              {lore.summary && (
                <p className="text-sm text-text-muted leading-relaxed">{lore.summary}</p>
              )}
              <span className="inline-block font-mono text-[12px] uppercase text-accent-violet-text group-hover:text-accent-violet-text transition-colors pt-1">
                Follow this thread
              </span>
            </Link>
          ) : (
            <p className="text-sm text-text-muted">The deck came up empty. Draw again.</p>
          )}
        </article>

        {/* Card II — Quote */}
        <article className="rounded-[20px] bg-press-pale p-6 sm:p-8 space-y-2">
          <p className="font-mono text-[12px] uppercase text-accent-cyan">
            II · The Word {quote?.speaker?.displayName ? `· ${quote.speaker.displayName}` : ""}
          </p>
          {quote ? (
            <div className="space-y-2">
              <blockquote className="font-display text-xl text-text-primary leading-snug">
                &ldquo;{quote.text}&rdquo;
              </blockquote>
              {quote.context && (
                <p className="text-xs text-text-muted italic leading-relaxed">— {quote.context}</p>
              )}
              {quote.episode?.slug && (
                <Link
                  href={`/episodes/${quote.episode.slug}`}
                  className="inline-block font-mono text-[12px] text-accent-cyan hover:text-accent-cyan transition-colors pt-1 underline underline-offset-4"
                >
                  From: {quote.episode.title}
                </Link>
              )}
            </div>
          ) : (
            <p className="text-sm text-text-muted">Silence. Draw again.</p>
          )}
        </article>

        {/* Card III — Prophecy */}
        <article className="rounded-[20px] bg-press-pale p-6 sm:p-8 space-y-2">
          <p className="font-mono text-[12px] uppercase text-accent-gold-text">
            III · The Prophecy
          </p>
          {prophecy ? (
            <Link href={`/lore/${prophecy.slug}`} className="group block space-y-1.5">
              <h2 className="font-display text-[34px] font-bold transition-colors text-ink group-hover:text-evidence">
                {prophecy.title}
              </h2>
              {prophecy.summary && (
                <p className="text-sm text-text-muted leading-relaxed">{prophecy.summary}</p>
              )}
              <span className="inline-block font-mono text-[12px] uppercase text-accent-gold-text group-hover:text-accent-gold-text transition-colors pt-1">
                Read the whole omen
              </span>
            </Link>
          ) : (
            <p className="text-sm text-text-muted">The future declined to load. Draw again.</p>
          )}
        </article>

        {/* Reroll */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <Link
            href="/draw"
            prefetch={false}
            className="press-btn press-btn-sm border-2 border-ink text-ink hover:bg-press-pale gap-2"
          >
            ↻ Draw again
          </Link>
          <Link
            href="/fun"
            className="font-mono text-[12px] text-text-muted hover:text-accent-violet-text transition-colors underline underline-offset-4"
          >
            ← The Fun Wing
          </Link>
        </div>
      </div>
    </div>
  );
}
