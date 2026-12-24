import Link from "next/link";
import type { Metadata } from "next";
import { PageHero } from "@/components/ui/page-hero";
import { SECTION_CARDS } from "@/lib/card-art";
import { RankBadge } from "@/components/rank/rank-badge";
import { RankUpToast } from "@/components/rank/rank-up-toast";
import { getCurrentUser } from "@/lib/auth";
import { isSubscribed } from "@/lib/subscription";
import { getUserRank } from "@/lib/rankings/get-user-rank";
import { RANKS } from "@/lib/rankings/ranks";
import { buildMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildMetadata({
  title: "Your Rank",
  description:
    "Rise through the ranks of the Cult: Initiate, Adept, Oracle, Archivist. Your rank grows as you explore the archive, contribute signals, and go deeper.",
  path: "/rank",
});

export default async function RankPage() {
  const user = await getCurrentUser();
  const isMember = user
    ? user.role === "admin" || (await isSubscribed(user.id).catch(() => false))
    : false;

  const data = user ? await getUserRank(user.id, isMember) : null;

  return (
    <>
      {data && <RankUpToast currentRankId={data.progress.current.id} />}
      <PageHero cards={SECTION_CARDS.trials} tone="play"
        title="The ranks"
        subtitle="Initiate · Adept · Oracle · Archivist"
      />

      <div className="mx-auto max-w-7xl px-5 py-12 space-y-14 *:max-w-3xl">

        {/* Current standing */}
        {data ? (
          <section className="border-t-2 border-ink pt-4 pb-5 space-y-5">
            <p className="text-xl font-bold text-ink">Your standing</p>
          <div className="flex flex-col items-center gap-3">
              <span
                className="text-5xl"
                style={{ color: data.progress.current.hex, textShadow: `0 0 24px ${data.progress.current.hex}66` }}
                aria-hidden="true"
              >
                {data.progress.current.glyph}
              </span>
              <RankBadge rank={data.progress.current} size="lg" />
              <p className="font-mono text-sm text-text-muted max-w-md leading-relaxed">
                {data.progress.current.blurb}
              </p>
              <p className="font-mono text-xs text-text-muted">
                Codex score: <span className="text-accent-gold-text font-bold">{data.score.toLocaleString("en-US")}</span>
              </p>
            </div>

            {/* Progress to next */}
            {data.progress.next ? (
              <div className="space-y-2 pt-2">
                <div className="flex items-center justify-between font-mono text-[12px] uppercase text-text-muted">
                  <span>{data.progress.current.title}</span>
                  <span>{data.progress.toNext.toLocaleString("en-US")} pts to {data.progress.next.title}</span>
                </div>
                <div className="h-2 w-full rounded-full bg-void overflow-hidden border border-border">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${data.progress.pct}%`,
                      background: `linear-gradient(90deg, ${data.progress.current.hex}, ${data.progress.next.hex})`,
                    }}
                  />
                </div>
              </div>
            ) : (
              <p className="font-mono text-xs text-accent-crimson-text pt-2">
                Maximum rank reached. You are the archive.
              </p>
            )}
          </section>
        ) : (
          <section className="rounded-[20px] bg-press-pale p-6 sm:p-8 space-y-4">
            <h2 className="font-display text-[34px] font-bold">
              Sign in to begin your ascent.
            </h2>
            <p className="font-mono text-[12px] text-text-muted max-w-md leading-relaxed">
              Every action in the archive — favoriting transmissions, saving signals, proposing
              investigations, going deep — raises your rank from Initiate to Archivist.
            </p>
            <Link
              href="/auth/signin"
              className="press-btn bg-press-ink text-white hover:bg-press-blue gap-2"
            >
              Sign in
            </Link>
          </section>
        )}

        {/* Score breakdown */}
        {data && (
          <section className="space-y-3">
            <p className="text-xl font-bold text-ink">How your score is built</p>
          <div className="border-t-2 border-ink divide-y divide-border">
              {data.lines.filter((l) => l.count > 0).length === 0 ? (
                <p className="p-5 font-mono text-xs text-text-muted italic">
                  No activity yet. Start exploring — every action counts.
                </p>
              ) : (
                data.lines
                  .filter((l) => l.count > 0)
                  .sort((a, b) => b.points - a.points)
                  .map((l) => (
                    <div key={l.label} className="flex items-center justify-between px-5 py-2.5">
                      <span className="font-mono text-xs text-text-muted">
                        {l.label} <span className="text-text-muted">× {l.count.toLocaleString("en-US")}</span>
                      </span>
                      <span className="font-mono text-xs font-bold text-accent-gold-text">+{l.points.toLocaleString("en-US")}</span>
                    </div>
                  ))
              )}
            </div>
          </section>
        )}


        {/* The ladder */}
        <section className="space-y-4">
          <h2 className="text-[40px]">The path</h2>
          <div className="space-y-3">
            {RANKS.map((r) => {
              const isCurrent = data?.progress.current.id === r.id;
              return (
                <div
                  key={r.id}
                  aria-current={isCurrent ? "step" : undefined}
                  className={`flex items-start gap-5 border-t-2 border-ink py-5 ${isCurrent ? "bg-press-yellow px-5" : ""}`}
                >
                  <span
                    className="text-3xl shrink-0 w-10"
                    aria-hidden="true"
                  >
                    {r.glyph}
                  </span>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-display text-xl font-bold">{r.title}</h3>
                      {isCurrent && (
                        <span className="text-[17px] font-semibold">
                          You are here
                        </span>
                      )}
                    </div>
                    <p className="font-mono text-[12px] text-text-muted leading-relaxed">{r.blurb}</p>
                    <p className="font-mono text-[12px] uppercase text-text-muted">
                      {r.minScore === 0 ? "Starting rank" : `${r.minScore.toLocaleString("en-US")} codex score`}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Ways to climb */}
        <section className="rounded-[20px] bg-press-pale p-6 sm:p-8 space-y-4">
          <h2 className="font-display text-[34px] font-bold">Climb faster.</h2>
          <p className="font-mono text-[12px] text-text-muted max-w-md leading-relaxed">
            Contribution is worth the most. Propose a signal for investigation, save what resonates,
            and go deep into the archive.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="/signals" className="press-btn press-btn-sm border-2 border-ink text-ink hover:bg-press-pale">
              Propose a signal
            </Link>
            <Link href="/explore" className="press-btn press-btn-sm border-2 border-ink text-ink hover:bg-press-pale">
              Explore the archive
            </Link>
            <Link href="/leaderboard" className="press-btn press-btn-sm border-2 border-ink text-ink hover:bg-press-pale">
              Leaderboard
            </Link>
            {!isMember && (
              <Link href="/premium" className="press-btn press-btn-sm border-2 border-ink text-ink hover:bg-press-pale">
                Become Initiate+
              </Link>
            )}
          </div>
        </section>
      </div>
    </>
  );
}
