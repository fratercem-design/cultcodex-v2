"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

// Routes that already carry the "Start here" invitation in their own content.
// Repeating it in a banner above them was pure chrome (2026-09 audit, SH-03).
const HIDDEN_ON = new Set(["/", "/start-here"]);

const STORAGE_KEY = "codex_entry_banner_dismissed";

export function EntryBanner({ episodeCount }: { episodeCount: string }) {
  const [visible, setVisible] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    try {
      if (!localStorage.getItem(STORAGE_KEY)) {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setVisible(true);
      }
    } catch {
      // storage blocked — skip banner
    }
  }, []);

  function dismiss() {
    try {
      localStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // ignore
    }
    setVisible(false);
  }

  if (!visible || HIDDEN_ON.has(pathname ?? "")) return null;

  return (
    // An <aside>, not role="banner": banner is the site-header landmark and the
    // top bar already is one; a second made screen-reader landmark menus list
    // this tip as the page header (2026-11 audit).
    <aside
      aria-label="New visitor tip"
      className="bg-press-pale text-press-ink"
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5">
        <p className="py-2 text-base">
          First time here? Pick from six ways into {episodeCount} episodes.{" "}
          <Link href="/start-here" className="press-link font-bold">
            Start here
          </Link>
        </p>
        <button
          type="button"
          onClick={dismiss}
          aria-label="Dismiss"
          /* 44px hit area around a small glyph (WCAG 2.2 Target Size). */
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center text-xl leading-none"
        >
          <span aria-hidden="true">×</span>
        </button>
      </div>
    </aside>
  );
}
