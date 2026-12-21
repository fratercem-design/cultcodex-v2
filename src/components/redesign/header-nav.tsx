"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export const MAIN_NAV = [
  { label: "Search", href: "/search" },
  { label: "Episodes", href: "/episodes" },
  { label: "People", href: "/people" },
  { label: "Themes", href: "/themes" },
  { label: "Oracle", href: "/oracle" },
  // The canvas's "Join" page is the membership comparison, which lives at
  // /premium (it holds the Stripe checkout). /join stays the community page.
  { label: "Join", href: "/premium" },
] as const;

export function HeaderNav() {
  const pathname = usePathname() ?? "/";
  return (
    <nav aria-label="Main" className="cx-nav">
      {MAIN_NAV.map((l) => {
        const current = pathname === l.href || pathname.startsWith(`${l.href}/`);
        return (
          <Link key={l.href} href={l.href} aria-current={current ? "page" : undefined}>
            {l.label}
          </Link>
        );
      })}
    </nav>
  );
}
