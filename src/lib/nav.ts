// ─── Single source of truth for the header navigation ─────────────────────────
//
// Six plain words, in the order people need them. Everything else is linked
// from the footer or from /explore, which lists the whole site by purpose
// (src/lib/site-directory.ts). Promote a page here only when it earns the slot.

export interface NavLink {
  readonly href: string;
  readonly label: string;
}

export const NAV_LINKS: readonly NavLink[] = [
  { href: "/search", label: "Search" },
  { href: "/episodes", label: "Episodes" },
  { href: "/people", label: "People" },
  { href: "/explore", label: "Themes" },
  { href: "/oracle", label: "Oracle" },
  { href: "/premium", label: "Join" },
];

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
