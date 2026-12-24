export const dynamic = "force-dynamic";

/**
 * /codex/quotes — full list of the user's saved quotes.
 *
 * Ordered most-recent-first. Each quote links back to the episode
 * anchor where it was saved.
 */
import Link from "next/link";
import Image from "next/image";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { getCurrentUser } from "@/lib/auth";
import { getSavedQuotes } from "@/lib/queries/codex";
import { PageHero } from "@/components/ui/page-hero";
import { SECTION_CARDS } from "@/lib/card-art";
import { EmptyState } from "@/components/ui/empty-state";
import { formatDate } from "@/lib/format/date";

export const metadata: Metadata = {
  alternates: { canonical: "/codex/quotes" },
  title: "Saved Quotes — CultCodex",
  description: "The lines that stayed with you.",
};

export default async function CodexQuotesPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/auth/signin?callbackUrl=/codex/quotes");

  const rows = await getSavedQuotes(user.id);

  return (
    <div>
      <PageHero
        cards={SECTION_CARDS.codex}
        title="Saved quotes"
        subtitle={
          rows.length === 0
            ? "No moments saved yet."
            : `${rows.length} moment${rows.length === 1 ? "" : "s"} in your codex`
        }
      />

      <div
        className="mx-auto max-w-7xl px-5 py-10 space-y-6"
      >
        <nav className="font-mono text-[12px] uppercase text-text-muted">
          <Link href="/codex" className="hover:text-accent-gold-text transition-colors">
            ← Back to your codex
          </Link>
        </nav>

        {rows.length === 0 ? (
          <>
            <EmptyState
              message="No moments saved yet"
              suggestion="Browse /quotes and tap the star to start collecting lines that land."
            />
            <div>
              <Link
                href="/quotes"
                className="press-btn press-btn-sm border-2 border-ink text-ink hover:bg-press-pale gap-2"
              >
                Browse quotes
              </Link>
            </div>
          </>
        ) : (
          <ul className="space-y-4">
            {rows.map((row) => (
              <li
                key={row.id}
                className="rounded-[20px] bg-press-pale p-6 sm:p-8"
              >
                <blockquote className="font-display text-xl leading-relaxed text-text-primary">
                  &ldquo;{row.quote.text}&rdquo;
                </blockquote>
                {row.quote.context && (
                  <p className="mt-2 text-xs text-text-muted italic">
                    {row.quote.context}
                  </p>
                )}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    {row.quote.speaker?.avatarUrl && (
                      <Image
                        src={row.quote.speaker.avatarUrl}
                        alt=""
                        width={24}
                        height={24}
                        className="h-6 w-6 rounded-full object-cover"
                      />
                    )}
                    {row.quote.speaker ? (
                      <Link
                        href={`/people/${row.quote.speaker.slug}`}
                        className="font-mono text-[12px] text-accent-violet-text underline underline-offset-4"
                      >
                        {row.quote.speaker.displayName}
                      </Link>
                    ) : (
                      <span className="font-mono text-[12px] uppercase text-text-muted">
                        Unknown speaker
                      </span>
                    )}
                    {row.quote.episode && (
                      <>
                        <span className="text-text-muted text-xs" aria-hidden>
                          ·
                        </span>
                        <Link
                          href={`/episodes/${row.quote.episode.slug}#quote-${row.quote.id}`}
                          className="font-mono text-[12px] text-text-muted hover:text-accent-gold-text transition-colors underline underline-offset-4"
                        >
                          {row.quote.episode.episodeNumber != null && (
                            <>
                              EP.
                              {String(row.quote.episode.episodeNumber).padStart(3, "0")}{" "}
                            </>
                          )}
                          {row.quote.episode.title}
                        </Link>
                      </>
                    )}
                  </div>
                  <span className="font-mono text-[12px] uppercase text-text-muted">
                    saved {formatDate(row.createdAt)}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
