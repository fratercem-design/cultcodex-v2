import Link from "next/link";
import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { NOT_REMOVED_LORE } from "@/lib/lore/removed-lore";
import { PageHero } from "@/components/ui/page-hero";

// Recompute at most twice an hour so a new day's card appears shortly after
// local midnight; within a day the pick is a pure function of the date, so
// every visitor sees the same three cards. Shareable by design.
export const revalidate = 1800;

export const metadata: Metadata = {
  alternates: { canonical: "/draw/today" },
  title: "Today's Draw — CultCodex",
  description:
    "The Codex draws three cards for everyone, once a day — a piece of lore, a real quote, and a prophecy. The same for all who look, until midnight.",
};

const TZ = "America/Los_Angeles";

// YYYY-MM-DD in the show's timezone, and a stable integer day-number for seeding.
function laToday(): { label: string; dayNumber: number } {
  const label = new Date().toLocaleDateString("en-CA", { timeZone: TZ }); // e.g. 2026-07-20
  const dayNumber = Math.floor(Date.parse(`${label}T00:00:00Z`) / 86_400_000);
  return { label, dayNumber };
}

// Deterministic pick: index into a pool by a decorrelated seed.
async function pickAt<T>(count: number, seed: number, take: (skip: number) => Promise<T | null>): Promise<T | null> {
  if (count <= 0) return null;
  return take(((seed % count) + count) % count);
}

async function loreOfDay(seed: number) {
  const count = await prisma.loreEntry.count({ where: { ...NOT_REMOVED_LORE, canonStatus: "humorous" } }).catch(() => 0);
  return pickAt(count, seed, (skip) =>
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

async function quoteOfDay(seed: number) {
  const count = await prisma.quote.count({ where: { speakerPersonId: { not: null } } }).catch(() => 0);
  return pickAt(count, seed, (skip) =>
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

async function prophecyOfDay(seed: number) {
  const count = await prisma.loreEntry.count({ where: { ...NOT_REMOVED_LORE, category: "prophecy" } }).catch(() => 0);
  return pickAt(count, seed, (skip) =>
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

export default async function TodaysDrawPage() {
  const { label, dayNumber } = laToday();
  // Decorrelate the three picks so they don't move in lockstep day to day.
  const [lore, quote, prophecy] = await Promise.all([
    loreOfDay(dayNumber),
    quoteOfDay(dayNumber * 7 + 3),
    prophecyOfDay(dayNumber * 13 + 5),
  ]);

  const prettyDate = new Date(`${label}T12:00:00Z`).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  return (
    <div className="min-h-screen bg-void">
      <PageHero
        tone="myth"
        title="Today&rsquo;s Draw"
        subtitle={
          <>
            {prettyDate}{" "}
            <span className="mt-2 block text-lg">Once a day the Codex draws for the whole cult at once. These three
            cards are the same for everyone who looks, until midnight. Share
            them; argue about them; return tomorrow for new ones.</span>
          </>
        }
      />

      <div className="mx-auto max-w-7xl px-5 py-10 space-y-5 *:max-w-2xl">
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
              {lore.summary && <p className="text-sm text-text-muted leading-relaxed">{lore.summary}</p>}
              <span className="inline-block font-mono text-[12px] uppercase text-accent-violet-text group-hover:text-accent-violet-text transition-colors pt-1">
                Follow this thread
              </span>
            </Link>
          ) : (
            <p className="text-sm text-text-muted">The deck kept its counsel today.</p>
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
            <p className="text-sm text-text-muted">Silence today.</p>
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
              {prophecy.summary && <p className="text-sm text-text-muted leading-relaxed">{prophecy.summary}</p>}
              <span className="inline-block font-mono text-[12px] uppercase text-accent-gold-text group-hover:text-accent-gold-text transition-colors pt-1">
                Read the whole omen
              </span>
            </Link>
          ) : (
            <p className="text-sm text-text-muted">The future declined to appear today.</p>
          )}
        </article>

        {/* Nav */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <Link
            href="/draw"
            prefetch={false}
            className="press-btn press-btn-sm border-2 border-ink text-ink hover:bg-press-pale gap-2"
          >
            ↻ Draw your own three
          </Link>
          <Link href="/fun" className="font-mono text-[12px] text-text-muted hover:text-accent-violet-text transition-colors underline underline-offset-4">
            ← The Fun Wing
          </Link>
        </div>
      </div>
    </div>
  );
}
