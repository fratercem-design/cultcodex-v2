import { PageHero } from "@/components/ui/page-hero";

/**
 * Server-renderable heading for /psychenomicon. The chronicle itself is
 * client-only (ssr: false) and fetches its data after mount, so without this
 * the server HTML had no H1 and no text at all. Shown as the dynamic-import
 * fallback and while the chronicle loads, then replaced by the chronicle's
 * own heading, so the page never carries two H1s.
 */
export function PsychenomiconChronicleShell() {
  return (
    <div className="min-h-screen bg-void">
      <PageHero
        tone="myth"
        title="The Psychenomicon"
        subtitle="A living book written from the archive: every episode becomes an illustrated chapter that tracks the people, conflicts and patterns running through the show."
      />
    </div>
  );
}
