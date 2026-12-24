"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface ChannelStatus {
  isLive: boolean;
  videoId: string | null;
  title: string | null;
}

interface AllLiveStatus {
  cultOfPsyche: ChannelStatus;
  psychesNightmares: ChannelStatus;
  nightmareFrequencies: ChannelStatus;
}

const EMPTY: AllLiveStatus = {
  cultOfPsyche: { isLive: false, videoId: null, title: null },
  psychesNightmares: { isLive: false, videoId: null, title: null },
  nightmareFrequencies: { isLive: false, videoId: null, title: null },
};

export function LiveBanner() {
  const [status, setStatus] = useState<AllLiveStatus>(EMPTY);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    async function check() {
      try {
        const res = await fetch("/api/live/status", { cache: "no-store" });
        const data = await res.json() as AllLiveStatus;
        setStatus(data);
      } catch {
        // banner just won't show on error
      }
    }
    check();
    const id = setInterval(check, 30_000);
    return () => clearInterval(id);
  }, []);

  // Psyche's Nightmares status is tracked, but it has no banner of its own.
  const live = status.cultOfPsyche.isLive
    ? status.cultOfPsyche
    : status.nightmareFrequencies.isLive
      ? status.nightmareFrequencies
      : null;
  if (!live || dismissed) return null;

  return (
    <div className="on-dark flex items-center bg-press-ink text-press-paper">
      <Link
        href="/cult-live"
        className="flex min-h-11 flex-1 flex-wrap items-center justify-center gap-x-3.5 gap-y-1 py-2.5 pl-5 text-base"
      >
        <span className="inline-flex items-center gap-2 font-bold text-press-yellow">
          <span aria-hidden="true" className="size-2.5 rounded-full bg-press-yellow" />
          Live now
        </span>
        <span className="underline underline-offset-4">{live.title ?? "Cult of Psyche"}</span>
      </Link>
      <button
        type="button"
        aria-label="Dismiss"
        onClick={() => setDismissed(true)}
        className="inline-flex size-11 shrink-0 items-center justify-center text-xl hover:text-press-yellow"
      >
        <span aria-hidden="true">×</span>
      </button>
    </div>
  );
}
