import {
  FREE_ORACLE_MONTHLY_LIMIT,
  INITIATE_ORACLE_MONTHLY_LIMIT,
  type TierSlug,
} from "@/lib/subscription-tiers";

/**
 * The three rungs as the home page and /premium draw them. Names and prices
 * stay in subscription-tiers.ts; this holds the picture and the short list.
 * Every highlight here is something the code enforces or delivers today.
 */
export interface Rung {
  art: string;
  artAlt: string;
  highlights: readonly string[];
}

export const OBSERVER: Rung = {
  art: "/images/press/tier1.svg",
  artAlt: "A caterpillar on a leaf",
  highlights: [
    "Every transcript and full search",
    `${FREE_ORACLE_MONTHLY_LIMIT} Oracle questions a month`,
    "A free Initiation Pack of cards",
  ],
};

export const RUNGS: Record<TierSlug, Rung> = {
  access: {
    art: "/images/press/tier2.svg",
    artAlt: "A chrysalis with one open eye",
    highlights: [
      `${INITIATE_ORACLE_MONTHLY_LIMIT} Oracle questions a month`,
      "Decode Mode on every episode",
      "The full Psychenomicon",
      "Double daily card credits",
    ],
  },
  system: {
    art: "/images/press/tier3.svg",
    artAlt: "A moth with its wings spread",
    highlights: [
      "Everything in Initiate+",
      "No monthly cap on Oracle questions",
      "The members' Salon",
      "Propose what gets investigated next",
      "Triple daily card credits",
    ],
  },
};
