"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { JOIN_FREE_HREF } from "@/lib/nav";

/**
 * "Join free" on static pages. Members go straight to their packs, because the
 * sign-in page doesn't forward someone who already has a session.
 */
export function JoinFreeLink({ label, className }: { label: string; className: string }) {
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/session-lite")
      .then((r) => r.json())
      .then((d: { user: unknown }) => {
        if (active) setSignedIn(Boolean(d.user));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return (
    <Link href={signedIn ? "/cards/packs" : JOIN_FREE_HREF} className={className}>
      {signedIn ? "Open your card packs" : label}
    </Link>
  );
}
