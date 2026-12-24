import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { FREE_ORACLE_MONTHLY_LIMIT, INITIATE_ORACLE_MONTHLY_LIMIT, TIERS, getTier, type TierSlug } from "@/lib/subscription-tiers";
import { PremiumStatusProvider } from "@/components/subscription/premium-status-provider";
import { PremiumManagePanel } from "@/components/subscription/premium-manage-panel";
import { MembershipCards, type MembershipTier } from "@/components/redesign/membership-cards";
import { CardRow } from "@/components/redesign/card-row";
import { SECTION_CARDS } from "@/lib/card-art";

export const revalidate = 3600;

const initiateTier = getTier("access");
const oracleTier = getTier("system");

export const metadata: Metadata = buildMetadata({
  title: "Join the Archive — Choose Your Role",
  description: `Initiate+ ($${initiateTier.priceMonthly}/mo): ${INITIATE_ORACLE_MONTHLY_LIMIT} cited Oracle questions a month and the Psychenomicon. Oracle ($${oracleTier.priceMonthly}/mo): unlimited Oracle questions and the Red Room.`,
  path: "/premium",
});

// Deep-link anchors keyed to the tiers' *display* names rather than their
// internal slugs, because that is what the old /subscribe links used.
// /premium#initiate and /premium#oracle therefore keep working.
const ANCHOR: Record<TierSlug, string> = {
  access: "initiate",
  system: "oracle",
};

// Copy and colours from the redesign canvas's Join page. Prices and the
// feature lists still come from TIERS, so what is sold matches what is enforced.
const LOOK: Record<TierSlug, Pick<MembershipTier, "line" | "cta" | "colors">> = {
  access: {
    line: "Understand what you’re watching.",
    cta: "Become an Initiate",
    colors: { bg: "#f6c61c", ink: "#14143a", btn: "#14143a", btnInk: "#ffffff" },
  },
  system: {
    line: `Everything in ${initiateTier.name}, and a hand in what gets investigated.`,
    cta: "Ascend to Oracle",
    colors: { bg: "#2545c4", ink: "#ffffff", btn: "#ffffff", btnInk: "#14143a" },
  },
};

const displayName = (name: string) => (name.endsWith(" Tier") ? name.slice(0, -" Tier".length) : name);

export default function PremiumPage() {
  const tiers: MembershipTier[] = TIERS.map((t) => ({
    slug: t.slug,
    anchor: ANCHOR[t.slug],
    name: displayName(t.name),
    role: t.role,
    priceMonthly: t.priceMonthly,
    priceAnnual: t.priceAnnual,
    // The canvas sets these without dashes; same words otherwise.
    features: t.features.map((f) => f.split(" — ").join(", ")),
    ...LOOK[t.slug],
  }));

  return (
    <PremiumStatusProvider>
      <div className="cx">
        <div className="cx-wrap" style={{ paddingTop: 48, paddingBottom: 96, display: "flex", flexDirection: "column", gap: 40 }}>
          <div className="cx-head-cards">
            <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
              <h1 className="cx-display cx-h1">Two doors past the archive</h1>
              <p className="cx-lede" style={{ maxWidth: "52ch" }}>
                Every transcript stays free. Membership opens the tools that read them for you.
              </p>
            </div>
            <CardRow slugs={SECTION_CARDS.initiation} eager />
          </div>
          {/* Renders only for members: manage billing or cancel. */}
          <PremiumManagePanel />
          <MembershipCards tiers={tiers} freeQuestions={FREE_ORACLE_MONTHLY_LIMIT} />
        </div>
      </div>
    </PremiumStatusProvider>
  );
}
