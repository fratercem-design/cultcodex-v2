"use client";

import { useEffect, useRef } from "react";

const GIFT_URL = "/gospel-of-psyches-nightmares.pdf";

/**
 * Download button for the Gospel. When `autostart` is true (arriving fresh from
 * sign-up) it triggers the download once on mount; the button is always the
 * manual fallback / re-download.
 */
export function GiftDownloadCta({ autostart = false }: { autostart?: boolean }) {
  const fired = useRef(false);

  useEffect(() => {
    if (!autostart || fired.current) return;
    fired.current = true;
    const a = document.createElement("a");
    a.href = GIFT_URL;
    a.download = "";
    a.rel = "noopener";
    document.body.appendChild(a);
    a.click();
    a.remove();
  }, [autostart]);

  return (
    <div className="flex flex-col items-center gap-2">
      <a
        href={GIFT_URL}
        download
        className="press-btn bg-press-ink text-white hover:bg-press-blue gap-2"
      >
        ↓ &nbsp;Download the Gospel (PDF)
      </a>
      {autostart && (
        <p className="font-mono text-[12px] uppercase text-text-muted">
          Your download should start automatically
        </p>
      )}
    </div>
  );
}
