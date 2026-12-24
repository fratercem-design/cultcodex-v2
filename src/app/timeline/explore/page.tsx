
import Link from "next/link";
import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { PageHero } from "@/components/ui/page-hero";
import { SECTION_CARDS } from "@/lib/card-art";
import { TimelineExplorer, type TimelineItem } from "@/components/timeline/timeline-explorer";
import { cleanTitle } from "@/lib/format/text";
import { ERAS } from "@/lib/eras";
import { buildMetadata } from "@/lib/seo";

export const revalidate = 600;
export const maxDuration = 30;

export const metadata: Metadata = buildMetadata({
  title: "Timeline Explorer: The Archive by Era",
  description:
    "An interactive map of every Cult of Psyche transmission across time. Filter by era, scan the activity histogram, and open any month of the archive.",
  path: "/timeline/explore",
});

export default async function TimelineExplorePage() {
  const rows = await prisma.episode
    .findMany({
      where: { status: "published", airDate: { not: null } },
      select: { slug: true, title: true, episodeNumber: true, airDate: true },
      orderBy: { airDate: "asc" },
    })
    .catch(() => [] as { slug: string; title: string; episodeNumber: number | null; airDate: Date | null }[]);

  const items: TimelineItem[] = rows
    .filter((r) => r.airDate)
    .map((r) => ({
      slug: r.slug,
      title: cleanTitle(r.title).slice(0, 120),
      episodeNumber: r.episodeNumber,
      date: r.airDate!.toISOString().slice(0, 10),
    }));

  return (
    <>
      <PageHero cards={SECTION_CARDS.transmissions} tone="archive"
        title="Timeline explorer"
        subtitle="Browse the archive by date and era."
      />

      <div className="mx-auto max-w-7xl px-5 py-12 space-y-10">
        {/* Era legend */}
        <section className="grid gap-3 sm:grid-cols-2">
          {ERAS.map((era) => (
            <div key={era.id} className="border-t-2 border-ink pt-4 pb-5">
              <p className="font-display text-xl font-bold text-text-primary">
                {era.sigil} {era.label}
              </p>
              <p className="font-mono text-[12px] uppercase text-text-muted">{era.subtitle}</p>
              <p className="mt-1 font-mono text-[12px] text-text-muted leading-relaxed">{era.description}</p>
            </div>
          ))}
        </section>

        {items.length > 0 ? (
          <TimelineExplorer items={items} />
        ) : (
          <p className="font-mono text-sm text-text-muted">No dated transmissions yet.</p>
        )}

        <section>
          <Link href="/timeline" className="font-mono text-xs text-text-muted hover:text-accent-gold-text transition-colors underline underline-offset-4">
            ← Classic chronological timeline
          </Link>
        </section>
      </div>
    </>
  );
}
