"use client";

import { TierCheckoutButton } from "@/components/subscription/tier-checkout-button";
import { usePremiumStatus } from "@/components/subscription/premium-status-provider";
import type { TierSlug } from "@/lib/subscription-tiers";

interface PremiumTierActionProps {
  tier: TierSlug;
  role: string;
  priceMonthly: number;
  priceAnnual: number;
  verb: string;
}

export function PremiumTierAction({ tier, role, priceMonthly, priceAnnual, verb }: PremiumTierActionProps) {
  const { loading, activeTier, signedIn } = usePremiumStatus();
  const isCurrent = !loading && activeTier === tier;

  if (isCurrent) {
    return <p className="rounded-[10px] border-3 border-current px-5 py-3.5 text-lg font-bold">This is your membership.</p>;
  }

  return (
    <TierCheckoutButton
      tier={tier}
      role={role}
      priceMonthly={priceMonthly}
      priceAnnual={priceAnnual}
      requireSignIn={!loading && !signedIn}
      verb={verb}
    />
  );
}
