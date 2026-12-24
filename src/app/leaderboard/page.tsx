import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { PageHero } from "@/components/ui/page-hero";
import { SECTION_CARDS } from "@/lib/card-art";
import { RankBadge } from "@/components/rank/rank-badge";
import { getLeaderboard } from "@/lib/rankings/leaderboard";
import { buildMetadata } from "@/lib/seo";

export const revalidate = 300;

export const metadata: Metadata = buildMetadata({
  title: "The Ascendant — Rank Leaderboard",
  description:
    "The highest-ranked members of the Cult, by codex score. Initiates, Adepts, Oracles, and Archivists who have gone deepest into the archive.",
  path: "/leaderboard",
});

export default async function LeaderboardPage() {
  const entries = await getLeaderboard(50).catch(() => []);

  return (
    <>
      <PageHero cards={SECTION_CARDS.trials} tone="play"
        title="The ascendant"
        subtitle="Who has gone deepest into the archive."
      />

      <div className="mx-auto max-w-7xl px-5 py-12 space-y-8 *:max-w-3xl">
        <section className="max-w-xl space-y-2">
          <p className="text-sm text-text-muted leading-relaxed">
            Ranked by <Link href="/rank" className="text-accent-gold-text underline underline-offset-4">codex score</Link> —
            earned through contribution, collection, and time in the cult. Only members who&apos;ve
            joined the Member Roll appear here.
          </p>
        </section>

        {entries.length === 0 ? (
          <div className="space-y-3">
            <p className="font-mono text-sm text-text-muted">
              The leaderboard is empty. Be the first to ascend.
            </p>
            <Link href="/rank" className="inline-block font-mono text-xs text-accent-gold-text underline underline-offset-4">
              See your rank
            </Link>
          </div>
        ) : (
          <ol className="border-t-3 border-ink">
            {entries.map((e, i) => {
              const Row = (
                <div
                  className="group flex items-center gap-4 border-b border-line-strong py-4"
                >
                  <span className="w-12 shrink-0 font-gothic text-[32px] font-semibold leading-none">{i + 1}</span>

                  {/* Avatar */}
                  {e.avatarUrl ? (
                    <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full border border-border">
                      <Image src={e.avatarUrl} alt={e.displayName} fill className="object-cover" sizes="44px" />
                    </div>
                  ) : (
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-border bg-elevated font-mono text-base text-text-muted">
                      {e.displayName.charAt(0).toUpperCase()}
                    </div>
                  )}

                  {/* Name + title */}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-lg font-semibold group-hover:text-evidence">{e.displayName}</p>
                    {e.memberTitle && (
                      <p className="truncate font-mono text-[12px] italic text-accent-gold-text">{e.memberTitle}</p>
                    )}
                  </div>

                  {/* Rank + score */}
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    <RankBadge rank={e.rank} size="sm" />
                    <span className="font-mono text-[12px] text-text-muted">
                      {e.score.toLocaleString("en-US")} pts
                    </span>
                  </div>
                </div>
              );

              return (
                <li key={e.userId}>
                  {e.hasPage ? (
                    <Link href={`/members/${e.codexSlug}`} className="block">{Row}</Link>
                  ) : (
                    Row
                  )}
                </li>
              );
            })}
          </ol>
        )}

        <section className="rounded-[20px] bg-press-pale p-6 sm:p-8 space-y-3">
          <h2 className="font-display text-[34px] font-bold text-ink">Climb the ranks.</h2>
          <p className="font-mono text-[12px] text-text-muted max-w-md leading-relaxed">
            Your rank rises with every contribution. Check where you stand and what it takes to ascend.
          </p>
          <Link href="/rank" className="press-btn border-2 border-ink text-ink hover:bg-press-pale gap-2">
            See your rank
          </Link>
        </section>
      </div>
    </>
  );
}
