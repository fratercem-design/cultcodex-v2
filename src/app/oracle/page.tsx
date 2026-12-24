import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { isSubscribed } from "@/lib/subscription";
import { OracleExampleExchanges } from "@/components/oracle/oracle-example-exchanges";
import { getCounts, getCountsOrNull, fmt, fmtEpisodeCount } from "@/lib/queries/stats";
import { socialMetadata } from "@/lib/seo";
import { FREE_ORACLE_MONTHLY_LIMIT, getTier, INITIATE_ORACLE_MONTHLY_LIMIT } from "@/lib/subscription-tiers";
import { OracleStage } from "@/components/redesign/oracle-stage";
import { NyxCardArt } from "@/components/redesign/art";
import { CardRow } from "@/components/redesign/card-row";
import { SECTION_CARDS } from "@/lib/card-art";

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
  const canAccess = user ? user.role === "admin" || (await isSubscribed(user.id)) : false;
  // Same guarded, cached counts as the rest of the site: null when the archive
  // can't be read, so the page never claims to search "0 moments".
  const archiveSize = (await getCountsOrNull())?.segments ?? null;

  return (
    <div className="cx">
      <OracleStage
        art={<NyxCardArt />}
        intro={
          <p style={{ margin: 0, maxWidth: "54ch", fontSize: 20, lineHeight: 1.5 }}>
            Nyx, the High Priestess, sits between the pillars with the scroll in her lap. Ask, and she answers
            from the archive with citations back to the source. Choose <strong>Draw a card</strong> and she reads
            one card from the Cult Codex deck against your question instead.
          </p>
        }
        afterConsole={
          canAccess ? null : (
            <p style={{ margin: 0, fontSize: 17 }}>
              {FREE_ORACLE_MONTHLY_LIMIT} questions free. {initiateTier.name} gives you {INITIATE_ORACLE_MONTHLY_LIMIT} a month for{" "}
              <Link href="/premium" style={{ color: "#f6c61c", fontWeight: 700 }}>${initiateTier.priceMonthly} a month</Link>.
            </p>
          )
        }
        aside={
          <>
            <h2 className="cx-display cx-h2-52">What it can see</h2>
            <p style={{ margin: 0, fontSize: 18, lineHeight: 1.55 }}>
              <strong>It reads</strong> transcripts, lore and profiles in this archive
              {archiveSize ? `, ${fmt(archiveSize)} moments in all` : ""}.
            </p>
            <p style={{ margin: 0, fontSize: 18, lineHeight: 1.55 }}>
              <strong>It doesn&rsquo;t read</strong> anything outside the archive, or episodes still waiting on a transcript.
            </p>
            <p style={{ margin: 0, fontSize: 18, lineHeight: 1.55 }}>
              <strong>It can be wrong.</strong> Every answer cites the episode and timestamp, so you can check.
            </p>
            <p style={{ margin: 0, fontSize: 18, lineHeight: 1.55 }}>
              Want a full spread instead of one card? <Link href="/tarot" style={{ fontWeight: 700 }}>Lay out the tarot table</Link>.
            </p>
            <CardRow slugs={SECTION_CARDS.oracle} />
          </>
        }
      />
      {!canAccess && (
        <section aria-labelledby="examples-heading" className="cx-legacy-band">
          <div className="cx-wrap" style={{ paddingTop: 56, paddingBottom: 72, display: "flex", flexDirection: "column", gap: 24, maxWidth: 880 }}>
            <h2 id="examples-heading" className="cx-display cx-h2-44" style={{ color: "#f4f5f7" }}>What an answer looks like</h2>
            <OracleExampleExchanges />
          </div>
        </section>
      )}
    </div>
  );
}
