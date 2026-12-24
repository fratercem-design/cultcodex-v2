import { trustedSummary } from "@/lib/format/speculative-summary";
export const dynamic = "force-dynamic";

/**
 * /codex/transmissions — full list of the user's saved (favorited) episodes.
 *
 * Backed by the existing Favorite table so the old /favorites page and
 * the new /codex surface point at the same data. Users arriving here
 * from /codex get consistent mythic styling and a "back" breadcrumb.
 */
import Link from "next/link";
import Image from "next/image";
import { fixThumbnailUrl } from "@/lib/format/thumbnail";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { getCurrentUser } from "@/lib/auth";
import { getSavedTransmissions } from "@/lib/queries/codex";
import { PageHero } from "@/components/ui/page-hero";
import { SECTION_CARDS } from "@/lib/card-art";
import { EmptyState } from "@/components/ui/empty-state";
import { formatDate } from "@/lib/format/date";

export const metadata: Metadata = {
  alternates: { canonical: "/codex/transmissions" },
  title: "Saved Transmissions — CultCodex",
  description: "Episodes you've saved for the return trip.",
};

export default async function CodexTransmissionsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/auth/signin?callbackUrl=/codex/transmissions");

  const rows = await getSavedTransmissions(user.id);

  return (
    <div>
      <PageHero
        cards={SECTION_CARDS.codex}
        title="Saved transmissions"
        subtitle={
          rows.length === 0
            ? "No transmissions saved yet."
            : `${rows.length} transmission${rows.length === 1 ? "" : "s"} in your codex`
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
              message="No transmissions saved yet"
              suggestion="Browse /episodes and tap the heart on any transmission you want to come back to."
            />
            <div>
              <Link
                href="/episodes"
                className="press-btn press-btn-sm bg-press-ink text-white hover:bg-press-blue gap-2"
              >
                Browse episodes
              </Link>
            </div>
          </>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {rows.map((fav) => (
              <Link
                key={fav.id}
                href={`/episodes/${fav.episode.slug}`}
                className="rounded-[20px] bg-press-pale p-6 sm:p-8 group"
              >
                {fav.episode.thumbnailUrl && (
                  <div className="relative mb-3 aspect-video w-full overflow-hidden rounded-md">
                    <Image
                      src={fixThumbnailUrl(fav.episode.thumbnailUrl)!}
                      alt=""
                      fill
                      unoptimized
                      className="object-cover"
                      sizes="(max-width: 768px) 100vw, 33vw"
                    />
                  </div>
                )}
                <div className="flex items-center gap-2 mb-1">
                  {fav.episode.episodeNumber != null && (
                    <span className="font-mono text-[12px] text-accent-gold-text font-bold">
                      EP.{String(fav.episode.episodeNumber).padStart(3, "0")}
                    </span>
                  )}
                  {fav.episode.airDate && (
                    <span className="font-mono text-[12px] text-text-muted">
                      {formatDate(fav.episode.airDate)}
                    </span>
                  )}
                </div>
                <h2 className="font-sans text-sm font-medium transition-colors line-clamp-2 group-hover:text-evidence">
                  {fav.episode.title}
                </h2>
                {trustedSummary(fav.episode.summaryShort) && (
                  <p className="mt-1 text-xs text-text-muted line-clamp-2">
                    {trustedSummary(fav.episode.summaryShort)}
                  </p>
                )}
                <p className="mt-2 font-mono text-[12px] text-text-muted">
                  saved {formatDate(fav.createdAt)}
                </p>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
