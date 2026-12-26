// ─── Single source of truth for the header navigation ─────────────────────────
//
// Four plain words: what a visitor can do here. Search sits beside them as an
// icon, and "Join free" is the signed-out user menu. Everything else is linked
// from the footer or from /explore, which lists the whole site by purpose
// (src/lib/site-directory.ts). Promote a page here only when it earns the slot.

export interface NavLink {
  readonly href: string;
  readonly label: string;
}

export const NAV_LINKS: readonly NavLink[] = [
  { href: "/episodes", label: "Watch" },
  { href: "/tarot", label: "Readings" },
  { href: "/shop", label: "Shop" },
  { href: "/premium", label: "Membership" },
];

/** Where "Join free" goes: sign in, then the free Initiation Pack. */
export const JOIN_FREE_HREF = `/auth/signin?callbackUrl=${encodeURIComponent("/cards/packs")}`;

/** Single-key shortcuts, active whenever no field has focus. */
export const NAV_SHORTCUTS: Readonly<Record<string, string>> = {
  "1": "/",
  "2": "/search",
  "3": "/episodes",
  "4": "/people",
  "5": "/explore",
  "6": "/oracle",
  "7": "/psychenomicon",
};
