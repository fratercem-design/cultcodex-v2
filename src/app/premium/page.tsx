import type { Metadata } from "next";
import Link from "next/link";
import { buildMetadata } from "@/lib/seo";
import { FREE_ORACLE_MONTHLY_LIMIT, INITIATE_ORACLE_MONTHLY_LIMIT, TIERS, getTier, type TierSlug } from "@/lib/subscription-tiers";
import { PremiumStatusProvider } from "@/components/subscription/premium-status-provider";
import { PremiumManagePanel } from "@/components/subscription/premium-manage-panel";
import { CardFan } from "@/components/ui/card-fan";
import { SECTION_CARDS } from "@/lib/card-art";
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

// One flat color per door.
const DOOR: Record<TierSlug, string> = {
  access: "bg-press-yellow text-press-ink",
  system: "on-dark bg-press-blue text-white",
};

export default function PremiumPage() {
  return (
    <PremiumStatusProvider>
      <div className="mx-auto max-w-7xl px-5 pb-24 pt-12">
        <div className="flex flex-wrap items-center justify-between gap-x-12 gap-y-7">
          <div className="min-w-0">
            <h1 className="heading-1">Two doors past the archive</h1>
            <p className="mt-6 max-w-[52ch] text-xl leading-normal">
              Every transcript stays free. Membership opens the tools that read them for you.
            </p>
          </div>
          <CardFan slugs={SECTION_CARDS.initiation} eager className="shrink-0" />
        </div>

        <div className="mt-8 empty:hidden">
          <PremiumManagePanel />
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          {TIERS.map((tier) => (
            <section
              key={tier.slug}
              id={ANCHOR[tier.slug]}
              aria-labelledby={`${tier.slug}-name`}
              className={`flex scroll-mt-6 flex-col gap-5 rounded-[20px] p-6 sm:p-10 ${DOOR[tier.slug]}`}
            >
              <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                <h2 id={`${tier.slug}-name`} className="text-[64px] leading-[0.95]">
                  {tier.name}
                </h2>
                {tier.badge && <p className="text-lg font-semibold">{tier.badge}</p>}
              </div>
              <p className="text-xl leading-snug">{tier.tagline}</p>
              {/* Price where the eye lands, not only inside the button. */}
              <p className="flex flex-wrap items-baseline gap-x-3.5 gap-y-1">
                <span className="font-gothic text-[84px] font-bold leading-[0.9]">${tier.priceMonthly}</span>
                <span className="text-[19px] font-semibold">
                  a month, or ${tier.priceAnnual} a year (saves ${tier.priceMonthly * 12 - tier.priceAnnual})
                </span>
              </p>
              <PremiumTierAction
                tier={tier.slug}
                role={tier.role}
                priceMonthly={tier.priceMonthly}
                priceAnnual={tier.priceAnnual}
                verb={VERB[tier.slug]}
              />
              <p className="text-lg italic leading-normal">&ldquo;{tier.psychologyHook}&rdquo;</p>
              <ul>
                {tier.features.map((f) => (
                  <li key={f} className="border-t border-current py-3 text-lg leading-snug">
                    {f}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>

        <p className="mt-10 text-[19px] leading-normal">
          Cancel any time. Instant access, no contracts. Not ready?{" "}
          <Link href="/oracle" className="press-link font-bold">
            Ask the Oracle {FREE_ORACLE_MONTHLY_LIMIT} free questions
          </Link>{" "}
          or{" "}
          <Link href="/start-here" className="press-link font-bold">
            start here
          </Link>
          .
        </p>
      </div>
    </PremiumStatusProvider>
  );
}
