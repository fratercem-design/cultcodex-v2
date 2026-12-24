/**
 * Skips the header, landing focus on the single
 * `<main id="main-content">` the root layout renders around every page.
 * Pages no longer render their own `<main>` (2026-11 audit), so the id is
 * present on every route and unique.
 */
export function SkipLink() {
  return (
    <a
      href="#main-content"
      className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:rounded-[10px] focus:bg-press-ink focus:px-4 focus:py-2 focus:font-bold focus:text-white"
    >
      Skip to main content
    </a>
  );
}
