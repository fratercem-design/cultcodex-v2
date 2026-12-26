import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { CatCourt } from "@/components/graphics/cat-court";
import { FreeTierAction } from "@/components/subscription/free-tier-action";
import { OBSERVER, RUNGS } from "@/lib/membership-ladder";
import { buildMetadata } from "@/lib/seo";
import { FREE_ORACLE_MONTHLY_LIMIT, INITIATE_ORACLE_MONTHLY_LIMIT, TIERS, getTier, type TierSlug } from "@/lib/subscription-tiers";
import { PremiumStatusProvider } from "@/components/subscription/premium-status-provider";
import { PremiumManagePanel } from "@/components/subscription/premium-manage-panel";
import { PremiumTierAction } from "@/components/subscription/premium-tier-action";

export const revalidate = 3600;

const initiateTier = getTier("access");
const oracleTier = getTier("system");

export const metadata: Metadata = buildMetadata({
  title: "Join the Archive — Choose Your Role",
  description: `Initiate+ ($${initiateTier.priceMonthly}/mo): ${INITIATE_ORACLE_MONTHLY_LIMIT} cited Oracle questions a month and the Psychenomicon. Oracle ($${oracleTier.priceMonthly}/mo): unlimited Oracle questions and the Red Room.`,
  path: "/premium",
});

// Ritual verb per tier — the dossier's rule: the CTA is never "Buy."
const VERB: Record<TierSlug, string> = {
  access: "Take the vow of",
  system: "Ascend to",
};

// Deep-link anchors keyed to the tiers' *display* names rather than their
// internal slugs, because that is what the old /subscribe links used and what
// anyone hand-writing a link would guess. /premium#initiate and /premium#oracle
// therefore keep working; the slugs (access/system) stay an implementation detail.
const ANCHOR: Record<TierSlug, string> = {
  access: "initiate",
  system: "oracle",
};

// One flat color per rung.
const PANEL: Record<TierSlug, string> = {
  access: "bg-press-yellow text-press-ink",
  system: "on-dark bg-press-blue text-white",
};

// Only what the code enforces or delivers. `false` reads as "No".
const COMPARE: { label: string; cells: [string | boolean, string | boolean, string | boolean] }[] = [
  { label: "Transcripts and search", cells: ["All", "All", "All"] },
  {
    label: "Oracle questions",
    cells: [`${FREE_ORACLE_MONTHLY_LIMIT} a month`, `${INITIATE_ORACLE_MONTHLY_LIMIT} a month`, "No monthly cap"],
  },
  { label: "Daily card credits", cells: ["Standard", "Double", "Triple"] },
  { label: "Decode Mode", cells: [false, true, true] },
  { label: "The Psychenomicon", cells: ["Samples", "In full", "In full"] },
  { label: "The Salon", cells: [false, false, true] },
  { label: "Propose what gets investigated", cells: [false, false, true] },
];

const QUESTIONS: { q: string; a: React.ReactNode }[] = [
  { q: "Can I use it without paying?", a: "Yes. Every transcript stays free, and so does your first card pack." },
  { q: "Can I cancel?", a: "Any time. There are no contracts." },
  {
    q: "What does the Oracle read?",
    a: "The show’s own transcripts, lore and profiles. It cites the episode and timestamp, and it can still be wrong.",
  },
  {
    q: "What if the archive gets me wrong?",
    a: (
      <>
        <Link href="/corrections" className="press-link font-bold">
          Send a correction
        </Link>{" "}
        to report an error or raise a concern about how you appear.
      </>
    ),
  },
];

const cellText = (cell: string | boolean) => (cell === true ? "Yes" : cell === false ? "No" : cell);

const CARD = "flex scroll-mt-6 flex-col overflow-hidden rounded-[20px] border-4 border-press-ink";
const ART = "h-auto w-full border-b-4 border-press-ink";

export default function PremiumPage() {
  return (
    <PremiumStatusProvider>
      <div className="mx-auto max-w-7xl px-5 pb-22 pt-12">
        <h1 className="heading-1 max-w-[12ch]">How awake do you want to be?</h1>
        <p className="mt-6 max-w-[52ch] text-xl leading-normal">
          Every transcript stays free. Membership opens the tools that read them for you, and keeps the show running.
        </p>

        <div className="mt-8 empty:hidden">
          <PremiumManagePanel />
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          <section aria-labelledby="free-name" className={`${CARD} bg-press-pale text-press-ink`}>
            <Image src={OBSERVER.art} alt={OBSERVER.artAlt} width={480} height={360} priority className={ART} />
            <div className="flex flex-1 flex-col gap-5 p-6 sm:p-7">
              <h2 id="free-name" className="text-[52px] leading-[0.95]">
                Observer
              </h2>
              <p className="text-xl leading-snug">Watch, search and read as much as you like.</p>
              <p className="flex flex-wrap items-baseline gap-x-3.5 gap-y-1">
                <span className="font-gothic text-[72px] font-bold leading-[0.9]">Free</span>
                <span className="text-lg font-semibold">always</span>
              </p>
              <FreeTierAction />
              <ul>
                {OBSERVER.highlights.map((h) => (
                  <li key={h} className="border-t border-current py-3 text-lg leading-snug">
                    {h}
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {TIERS.map((tier) => (
            <section
              key={tier.slug}
              id={ANCHOR[tier.slug]}
              aria-labelledby={`${tier.slug}-name`}
              className={`${CARD} ${PANEL[tier.slug]}`}
            >
              <Image
                src={RUNGS[tier.slug].art}
                alt={RUNGS[tier.slug].artAlt}
                width={480}
                height={360}
                priority
                className={ART}
              />
              <div className="flex flex-1 flex-col gap-5 p-6 sm:p-7">
                <h2 id={`${tier.slug}-name`} className="text-[52px] leading-[0.95]">
                  {tier.name}
                </h2>
                <p className="text-xl leading-snug">{tier.tagline}</p>
                {/* Price where the eye lands, not only inside the button. */}
                <p className="flex flex-wrap items-baseline gap-x-3.5 gap-y-1">
                  <span className="font-gothic text-[72px] font-bold leading-[0.9]">${tier.priceMonthly}</span>
                  <span className="text-lg font-semibold">a month, or ${tier.priceAnnual} a year</span>
                </p>
                <PremiumTierAction
                  tier={tier.slug}
                  role={tier.role}
                  priceMonthly={tier.priceMonthly}
                  priceAnnual={tier.priceAnnual}
                  verb={VERB[tier.slug]}
                />
                <ul>
                  {RUNGS[tier.slug].highlights.map((h) => (
                    <li key={h} className="border-t border-current py-3 text-lg leading-snug">
                      {h}
                    </li>
                  ))}
                </ul>
                <details className="border-t border-current pt-1">
                  <summary className="flex min-h-11 cursor-pointer items-center text-lg font-bold underline underline-offset-4">
                    Everything included
                  </summary>
                  <ul className="mt-2 list-disc space-y-2 pl-5 text-[17px] leading-snug">
                    {tier.features.map((f) => (
                      <li key={f}>{f}</li>
                    ))}
                  </ul>
                </details>
              </div>
            </section>
          ))}
        </div>
      </div>

      <section aria-labelledby="compare-heading" className="bg-white">
        <div className="mx-auto max-w-7xl px-5 py-22">
          <h2 id="compare-heading" className="heading-2">
            Side by side
          </h2>
          {/* The table scrolls inside its frame on a phone; the page does not. */}
          <div
            tabIndex={0}
            role="region"
            aria-labelledby="compare-heading"
            className="mt-9 overflow-x-auto rounded-[20px] border-4 border-press-ink"
          >
            <table className="w-full min-w-[620px] border-collapse text-left text-lg">
              <thead className="bg-press-ink font-gothic text-[26px] text-white">
                <tr>
                  <th scope="col" className="px-5 py-3 font-semibold">
                    What you get
                  </th>
                  <th scope="col" className="px-5 py-3 font-semibold">
                    Observer
                  </th>
                  {TIERS.map((tier) => (
                    <th
                      key={tier.slug}
                      scope="col"
                      className={`px-5 py-3 font-semibold ${tier.slug === "access" ? "bg-press-yellow text-press-ink" : ""}`}
                    >
                      {tier.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {COMPARE.map((row) => (
                  <tr key={row.label} className="border-t-2 border-press-ink">
                    <th scope="row" className="px-5 py-3.5 font-semibold">
                      {row.label}
                    </th>
                    {row.cells.map((cell, i) => (
                      <td key={i} className={`px-5 py-3.5 ${cell ? "font-semibold" : ""} ${i === 1 ? "bg-press-yellow/30" : ""}`}>
                        {cellText(cell)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section aria-labelledby="youtube-heading" className="on-dark bg-press-red text-white">
        <div className="mx-auto grid max-w-7xl gap-x-16 gap-y-10 px-5 py-22 lg:grid-cols-2">
          <div className="flex flex-col items-start gap-6">
            <h2 id="youtube-heading" className="heading-2">
              Already on YouTube?
            </h2>
            <p className="max-w-[44ch] text-xl leading-normal">
              Support the show from inside the live chat with a channel membership and its member emojis.
            </p>
            <Link href="/youtube-members" className="press-btn bg-press-yellow text-press-ink hover:bg-white">
              See channel memberships
            </Link>
          </div>
          <div className="space-y-3.5">
            {QUESTIONS.map(({ q, a }, i) => (
              <details key={q} open={i === 0} className="rounded-2xl border-4 border-press-ink bg-white px-5 py-1 text-press-ink">
                <summary className="min-h-12 cursor-pointer py-3 text-[19px] font-bold">{q}</summary>
                <p className="pb-4 text-[17px] leading-normal">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
      <CatCourt />
    </PremiumStatusProvider>
  );
}
