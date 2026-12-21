"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface ChannelStatus {
  isLive: boolean;
  title: string | null;
}

interface LiveStatus {
  cultOfPsyche?: ChannelStatus;
  nightmareFrequencies?: ChannelStatus;
}

/**
 * The navy "Live now" strip above the header (redesign canvas, Header).
 * Polls the same endpoint the old live banner used, every 30 seconds, and
 * renders nothing until a stream is actually live.
 */
export function LiveStrip() {
  const [title, setTitle] = useState<string | null | undefined>(undefined);

  useEffect(() => {
    let active = true;
    async function check() {
      try {
        const res = await fetch("/api/live/status", { cache: "no-store" });
        const data = (await res.json()) as LiveStatus;
        const live = data.cultOfPsyche?.isLive
          ? data.cultOfPsyche
          : data.nightmareFrequencies?.isLive
            ? data.nightmareFrequencies
            : null;
        if (active) setTitle(live ? (live.title ?? "") : undefined);
      } catch {
        // The strip simply stays hidden when status can't be read.
      }
    }
    check();
    const id = setInterval(check, 30_000);
    return () => {
      active = false;
      clearInterval(id);
    };
  }, []);

  if (title === undefined) return null;
  return (
    <Link href="/cult-live" className="cx-live">
      <span className="cx-live-tag">
        <span className="cx-live-dot" aria-hidden="true" />
        Live now
      </span>
      <span className="cx-live-title">{title || "Cult of Psyche is streaming"}</span>
    </Link>
  );
}
