import type { Metadata } from "next";
import { PageHero } from "@/components/ui/page-hero";
import { SECTION_CARDS } from "@/lib/card-art";
import { prisma } from "@/lib/db";
import { buildMetadata } from "@/lib/seo";
import { ClapPurchase } from "@/components/claps/clap-purchase";

// Live board — always render fresh so new purchases and spotlights appear
// immediately (also keeps the build from querying the DB for this page).
export const dynamic = "force-dynamic";

export const metadata: Metadata = buildMetadata({
  title: "Clap Tokens — #cultofpsyche",
  description:
    "Buy a clap for the Cult of Psyche. $20 gets a 24-hour clap spotlight and a token vested forever to your nickname on the board.",
  path: "/claps",
});

const MEDAL = ["①", "②", "③"];

export default async function ClapsPage() {
  const now = new Date();
  const [holders, spotlights] = await Promise.all([
    prisma.clapHolder
      .findMany({
        where: { hidden: false, tokens: { gt: 0 } },
        orderBy: [{ tokens: "desc" }, { createdAt: "asc" }],
        take: 100,
        select: { id: true, nickname: true, tokens: true },
      })
      .catch(() => []),
    prisma.clapToken
      .findMany({
        where: { spotlightUntil: { gt: now }, holder: { hidden: false } },
        orderBy: { createdAt: "desc" },
        take: 20,
        select: {
          id: true,
          quantity: true,
          spotlightUntil: true,
          holder: { select: { nickname: true } },
        },
      })
      .catch(() => []),
  ]);

  const cashtag = process.env.NEXT_PUBLIC_CASHAPP_CASHTAG ?? "";

  return (
    <>
      <PageHero cards={SECTION_CARDS.broadcast} tone="play"
        title="Clap tokens"
        subtitle="#cultofpsyche — put your hands together, permanently."
      />

      <div className="mx-auto max-w-7xl px-5 py-12 space-y-10 *:max-w-3xl">
        {/* Active 24-hour claps */}
        {spotlights.length > 0 && (
          <section className="space-y-3">
            <p className="text-xl font-bold text-ink">Clapping right now</p>
          <div className="flex flex-wrap gap-2">
              {spotlights.map((s) => (
                <span
                  key={s.id}
                  className="animate-pulse rounded-full border border-accent-gold/50 bg-accent-gold/10 px-4 py-1.5 font-display text-xl font-bold text-accent-gold-text"
                  title={`Clap active until ${s.spotlightUntil?.toISOString()}`}
                >
                  👏 {s.holder.nickname}
                  {s.quantity > 1 ? ` ×${s.quantity}` : ""}
                </span>
              ))}
            </div>
          </section>
        )}

        {/* Purchase */}
        <ClapPurchase cashtag={cashtag} />

        {/* The board */}
        <section className="space-y-3">
          <p className="text-xl font-bold text-ink">The clap board</p>
{holders.length === 0 ? (
            <p className="border-t-2 border-ink pt-4 pb-5 font-mono text-xs text-text-muted">
              No claps yet. Be the first name on the board.
            </p>
          ) : (
            <ol className="border-t-2 border-ink divide-y divide-border">
              {holders.map((h, i) => (
                <li key={h.id} className="flex items-center gap-4 px-4 py-3">
                  <span className="w-8 shrink-0 font-mono text-sm text-accent-gold-text">
                    {MEDAL[i] ?? i + 1}
                  </span>
                  <span className="min-w-0 flex-1 truncate font-display text-xl font-bold text-text-primary">
                    {h.nickname}
                  </span>
                  <span className="shrink-0 font-mono text-sm text-accent-cyan">
                    👏 × {h.tokens}
                  </span>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>
    </>
  );
}
