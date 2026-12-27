"use client";

import { useEffect, useState, type MouseEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { JOIN_FREE_HREF } from "@/lib/nav";

const MEMBER_HREF = "/cards/packs";

/**
 * "Join free" on static pages. Members go straight to their packs, because the
 * sign-in page doesn't forward someone who already has a session.
 */
export function JoinFreeLink({ label, className }: { label: string; className: string }) {
  const router = useRouter();
  // null until the session check answers. A click before then waits for it.
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  const [clicked, setClicked] = useState(false);
  const href = signedIn ? MEMBER_HREF : JOIN_FREE_HREF;

  useEffect(() => {
    let active = true;
    const settle = (value: boolean) => {
      if (active) setSignedIn(value);
    };
    // The timeout keeps a stalled check from holding a click forever.
    fetch("/api/auth/session-lite", { signal: AbortSignal.timeout(5000) })
      .then((r) => r.json())
      .then((d: { user: unknown }) => settle(Boolean(d.user)))
      .catch(() => settle(false));
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (clicked && signedIn !== null) router.push(href);
  }, [clicked, signedIn, href, router]);

  function holdEarlyClick(e: MouseEvent) {
    // Leave "open in a new tab" clicks to the browser.
    if (signedIn !== null || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    setClicked(true);
  }

  return (
    <Link
      href={href}
      onClick={holdEarlyClick}
      aria-busy={clicked && signedIn === null}
      className={className}
    >
      {signedIn ? "Open your card packs" : label}
    </Link>
  );
}
