import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { isSubscribed } from "@/lib/subscription";
import { OracleRoom } from "@/components/oracle/oracle-room";
import { OracleExampleExchanges } from "@/components/oracle/oracle-example-exchanges";
import { CardFan } from "@/components/ui/card-fan";
import { SECTION_CARDS } from "@/lib/card-art";
import Link from "next/link";
import { getCounts, getCountsOrNull, fmtEpisodeCount } from "@/lib/queries/stats";
import { socialMetadata } from "@/lib/seo";
import { FREE_ORACLE_MONTHLY_LIMIT, getTier, INITIATE_ORACLE_MONTHLY_LIMIT } from "@/lib/subscription-tiers";

const initiateTier = getTier("access");

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const counts = await getCounts().catch(() => null);
  return {
    alternates: { canonical: "/oracle" },
    title: "Ask the Oracle — AI Search — CultCodex",
    description: `Ask the archive anything. The Oracle answers from ${fmtEpisodeCount(counts?.episodes ?? 0)} episodes and cites each answer back to its source. Included with Initiate+.`,
    ...socialMetadata({
      title: "Ask the Oracle — AI Search — CultCodex",
      description: "Ask questions about the Cult of Psyche archive and receive answers cited to episodes and timestamps.",
      path: "/oracle",
      image: { route: "/oracle", alt: "Ask the Oracle — AI search across the Cult of Psyche archive" },
    }),
  };
}

export default async function OraclePage() {
  const user = await getCurrentUser();
  const canAccess = user
    ? user.role === "admin" || (await isSubscribed(user.id))
    : false;

  // Quality quote: speaker + context + 60+ chars, no boilerplate
  const BOILERPLATE = ["vidIQ", "future initiate", "Hello,", "subscribe", "like and share"];
  const qualityPool = await prisma.quote.findMany({
    where: {
      speakerPersonId: { not: null },
      context: { not: null },
      AND: BOILERPLATE.map((phrase) => ({ text: { not: { contains: phrase } } })),
    },
    select: { id: true, text: true },
    take: 500,
    orderBy: { createdAt: "desc" },
  });
  const meaningful = qualityPool.filter((q) => q.text.length >= 60);
  const pool = meaningful.length > 0 ? meaningful : qualityPool;
  // eslint-disable-next-line react-hooks/purity -- server component: runs once per request, no re-render risk
  const pick = pool[Date.now() % pool.length] ?? pool[0];
  const quotes = pick
    ? await prisma.quote.findMany({
        where: { id: pick.id },
        take: 1,
        include: { speaker: true, episode: true },
      })
    : [];
  const quote = quotes[0] ?? null;

  // Same guarded, cached counts as the rest of the site: null when the archive
  // can't be read, so the page never claims to search "0 archive moments".
  const archiveSize = (await getCountsOrNull())?.segments ?? null;

  return (
    <>
      <OracleRoom
        intro={
          archiveSize !== null ? (
            <p className="max-w-[54ch] text-xl leading-normal">
              Nyx, the High Priestess, sits between the pillars with the scroll in her lap. Ask, and she answers from the
              archive with citations back to the source.
            </p>
          ) : (
            <p role="status" className="max-w-[54ch] text-xl leading-normal">
              The archive can&apos;t be read right now, so the Oracle has nothing to search. Try again in a few minutes.
            </p>
          )
        }
        terms={
          canAccess ? null : (
            <p className="text-[17px] leading-normal">
              {FREE_ORACLE_MONTHLY_LIMIT} questions free every month, no account needed. Initiate+ gives you{" "}
              {INITIATE_ORACLE_MONTHLY_LIMIT} a month for{" "}
              <Link href="/premium" className="font-bold underline underline-offset-4">
                ${initiateTier.priceMonthly}
              </Link>
              .
            </p>
          )
        }
        aside={
          // What it knows, what it doesn't, how it cites (2026-09 audit, OR-01).
          <section aria-labelledby="sight-heading" className="space-y-5 text-lg leading-relaxed">
            <h2 id="sight-heading" className="text-[52px]">
              What it can see
            </h2>
            <p>
              <strong>It reads</strong> transcripts, lore and profiles in this archive
              {archiveSize !== null && `, ${archiveSize.toLocaleString("en-US")} moments in all`}.
            </p>
            <p>
              <strong>It doesn&apos;t read</strong> anything outside the archive, or episodes still waiting on a transcript.
            </p>
            <p>
              <strong>It can be wrong.</strong> Every answer cites the episode and timestamp, so you can check.
            </p>
            <CardFan slugs={SECTION_CARDS.oracle} className="pt-3" />
          </section>
        }
      />

      <div className="mx-auto max-w-7xl space-y-20 px-5 pb-24">
        {!canAccess && <OracleExampleExchanges />}

        {/* ── A line from the show (quality-filtered random quote) ── */}
        {quote && (
          <figure className="border-t-3 border-ink pt-8">
            <blockquote className="max-w-[28ch] text-balance font-gothic text-[clamp(36px,4.4vw,56px)] font-medium leading-[1.05]">
              &ldquo;{quote.text}&rdquo;
            </blockquote>
            <figcaption className="mt-5 max-w-[68ch] text-lg leading-normal">
              {quote.speaker && (
                <Link href={`/people/${quote.speaker.slug}`} className="press-link font-semibold">
                  {quote.speaker.displayName}
                </Link>
              )}
              {quote.episode && (
                <>
                  , in{" "}
                  <Link href={`/episodes/${quote.episode.slug}`} className="press-link font-semibold">
                    {quote.episode.title}
                  </Link>
                </>
              )}
              . {quote.context}
            </figcaption>
          </figure>
        )}

        <div className="grid gap-6 lg:grid-cols-2">
          {!canAccess && (
            <section className="on-dark flex flex-col items-start gap-4 rounded-[20px] bg-press-blue px-7 py-10 text-white sm:px-9">
              <h2 className="text-[52px] leading-[0.95]">Keep asking</h2>
              <p className="text-lg leading-relaxed">
                Initiate+ gives you {INITIATE_ORACLE_MONTHLY_LIMIT} Oracle questions each month, Decode Mode on every
                episode and the Psychenomicon. Instant access, cancel any time.
              </p>
              <Link href="/premium" className="press-btn mt-auto bg-press-yellow text-press-ink hover:bg-white">
                Join for ${initiateTier.priceMonthly} a month
              </Link>
            </section>
          )}
          {/* Sibling divination tool — the Tarot reading is a distinct mode from AI Q&A */}
          <section className="flex flex-col items-start gap-4 rounded-[20px] bg-press-yellow px-7 py-10 text-press-ink sm:px-9">
            <h2 className="text-[52px] leading-[0.95]">Prefer symbols?</h2>
            <p className="text-lg leading-relaxed">
              The Cult of Psyche Tarot pulls a reading from the same archive: 80 cards of its archetypes and recurring forces.
            </p>
            <Link href="/tarot" className="press-btn mt-auto bg-press-ink text-white hover:bg-press-blue">
              Pull a tarot reading
            </Link>
          </section>
        </div>
      </div>
    </>
  );
}
