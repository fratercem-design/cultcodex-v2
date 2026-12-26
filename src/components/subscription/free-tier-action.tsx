"use client";

import Link from "next/link";
import { usePremiumStatus } from "@/components/subscription/premium-status-provider";
import { JOIN_FREE_HREF } from "@/lib/nav";

/** The free rung's button: join when signed out, open the cards when signed in. */
export function FreeTierAction() {
  const { signedIn } = usePremiumStatus();

  return (
    <Link
      href={signedIn ? "/cards/packs" : JOIN_FREE_HREF}
      className="press-btn min-h-15 w-full bg-white text-xl text-press-ink hover:bg-press-ink hover:text-white"
    >
      {signedIn ? "Open your card packs" : "Join free"}
    </Link>
  );
}
