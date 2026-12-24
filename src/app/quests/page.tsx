import Link from "next/link";
import type { Metadata } from "next";
import { PageHero } from "@/components/ui/page-hero";
import { SECTION_CARDS } from "@/lib/card-art";
import { getCurrentUser } from "@/lib/auth";
import { isSubscribed } from "@/lib/subscription";
import { getQuestProgress } from "@/lib/quests/get-quest-progress";
import { QUESTS } from "@/lib/quests/quests";
import { buildMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildMetadata({
  title: "The Trials — Unlock Hidden Fragments",
  description:
    "Complete the Trials of the Codex — favorite transmissions, save signals, contribute — to unlock hidden lore fragments and rise through the cult.",
  path: "/quests",
});

export default async function QuestsPage() {
  const user = await getCurrentUser();
  const isMember = user
    ? user.role === "admin" || (await isSubscribed(user.id).catch(() => false))
    : false;
  const progress = user ? await getQuestProgress(user.id, isMember) : null;
  const completed = progress?.filter((p) => p.done).length ?? 0;

  return (
    <>
      <PageHero cards={SECTION_CARDS.trials} tone="play"
        title="The trials"
        subtitle="Complete the rites. Unlock what's hidden."
      />

      <div className="mx-auto max-w-7xl px-5 py-12 space-y-10 *:max-w-3xl">
        <section className="max-w-xl space-y-2">
          <p className="text-sm text-text-muted leading-relaxed">
            Each Trial is a rite of passage through the archive. Complete one to unlock a hidden
            lore fragment — and climb the <Link href="/rank" className="text-accent-gold-text underline underline-offset-4">ranks</Link>.
          </p>
          {progress && (
            <p className="font-mono text-[12px] text-text-muted">
              {completed} of {QUESTS.length} trials complete
            </p>
          )}
        </section>

        {!user && (
          <section className="rounded-[20px] bg-press-pale p-6 sm:p-8 space-y-3">
            <p className="text-xl font-bold text-ink">Sign in to begin</p>
          <p className="font-mono text-[12px] text-text-muted max-w-md">
              The Trials track your real activity in the archive. Sign in to begin your rites.
            </p>
            <Link href="/auth/signin" className="press-btn bg-press-ink text-white hover:bg-press-blue gap-2">
              Sign in
            </Link>
          </section>
        )}

        <section className="space-y-4">
          {QUESTS.map((q) => {
            const p = progress?.find((x) => x.quest.slug === q.slug);
            const done = p?.done ?? false;
            return (
              <div
                key={q.slug}
                className="space-y-4 border-t-3 border-ink pb-6 pt-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <p className="text-[17px] text-ink-2">{q.rite}</p>
                    <h2 className="font-display text-[34px] font-bold">{q.title}</h2>
                    <p className="font-mono text-[12px] text-text-muted leading-relaxed">{q.description}</p>
                  </div>
                  {done ? (
                    <span className="shrink-0 text-[17px] font-semibold">Complete</span>
                  ) : (
                    <span className="shrink-0 text-[17px] text-ink-2">Not finished</span>
                  )}
                </div>

                {/* Progress */}
                {p && (
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between font-mono text-[12px] text-text-muted">
                      <span>{p.current} / {p.target} {q.metricLabel}</span>
                      <span>{p.pct}%</span>
                    </div>
                    <div className="h-3 w-full overflow-hidden bg-elevated">
                      <div className="h-full bg-press-blue" style={{ width: `${p.pct}%` }} />
                    </div>
                  </div>
                )}

                {/* Action */}
                <div className="flex items-center gap-3 pt-1">
                  {done ? (
                    <Link href={`/quests/${q.slug}`} className="press-btn press-btn-sm border-2 border-ink text-ink hover:bg-press-pale">
                      Claim fragment
                    </Link>
                  ) : (
                    <Link href={q.hintHref} className="font-mono text-[12px] text-text-muted hover:text-text-primary transition-colors underline underline-offset-4">
                      {q.hint}
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </section>
      </div>
    </>
  );
}
