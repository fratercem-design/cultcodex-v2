"use client";

// Client-only shell for interactive overlays that must not run on the server.
// Imported by the root layout, which is a Server Component; placing dynamic()
// with { ssr: false } here is the correct Next.js 16 pattern.

import dynamic from "next/dynamic";


const KonamiEasterEgg = dynamic(
  () => import("@/components/ui/konami-easter-egg").then((m) => m.KonamiEasterEgg),
  { ssr: false }
);

const CommandPalette = dynamic(
  () => import("@/components/search/command-palette").then((m) => m.CommandPalette),
  { ssr: false }
);

const EasterEggs = dynamic(
  () => import("@/components/easter-eggs/easter-eggs").then((m) => m.EasterEggs),
  { ssr: false }
);

const UnlockWatcher = dynamic(
  () => import("@/components/cards/codex/unlock-watcher").then((m) => m.UnlockWatcher),
  { ssr: false }
);

// The ambient particle layer and its floating appearance toggle were drawn
// for the dark terminal frame; the 2026-12 redesign's light pages have no
// place for them, so they are no longer mounted (their modules are kept).
export function ClientOverlays() {
  return (
    <>
      <KonamiEasterEgg />
      <CommandPalette />
      <UnlockWatcher />
      <EasterEggs />
    </>
  );
}
