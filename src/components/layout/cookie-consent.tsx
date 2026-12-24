"use client";

import { useState, useEffect } from "react";
import { GoogleAnalytics } from "@next/third-parties/google";

const KEY = "cookie_consent";

type ConsentState = "pending" | "accepted" | "declined";

export function CookieConsent({ gaId }: { gaId: string }) {
  const [consent, setConsent] = useState<ConsentState | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem(KEY);
    // Reading from localStorage requires setState-in-effect; this is intentional.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setConsent(stored === "accepted" ? "accepted" : stored === "declined" ? "declined" : "pending");
  }, []);

  function accept() {
    localStorage.setItem(KEY, "accepted");
    setConsent("accepted");
  }

  function decline() {
    localStorage.setItem(KEY, "declined");
    setConsent("declined");
  }

  return (
    <>
      {consent === "accepted" && <GoogleAnalytics gaId={gaId} />}

      {consent === "pending" && (
        /* Compact and even-handed (2026-09 audit, G-02/MO-01): one line, two
           equal-weight buttons. */
        <div
          className="fixed inset-x-0 bottom-0 z-[85] border-t-[3px] border-press-ink bg-white text-press-ink"
          role="dialog"
          aria-label="Cookie consent"
        >
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-5 py-2">
            <p className="text-base leading-snug">
              Google Analytics helps us see which episodes people use.{" "}
              No data is sold.
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={decline}
                className="min-h-11 rounded-[10px] border-2 border-press-ink px-5 text-base font-bold hover:bg-press-pale"
              >
                Decline
              </button>
              <button
                type="button"
                onClick={accept}
                className="min-h-11 rounded-[10px] border-2 border-press-ink px-5 text-base font-bold hover:bg-press-pale"
              >
                Accept
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
