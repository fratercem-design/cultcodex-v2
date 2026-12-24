import { PageHero } from "@/components/ui/page-hero";
import { SECTION_CARDS } from "@/lib/card-art";
import { EntityGlanceBar } from "@/components/ui/entity-glance-bar";
import { SeriesCard } from "@/components/archive/series-card";
import { EmptyState } from "@/components/ui/empty-state";
import { getSeries } from "@/lib/queries/series";
import { getSeriesAggregates } from "@/lib/queries/stats";

export const revalidate = 600;

export const metadata = {
  alternates: { canonical: "/series" },
  title: "Cult of Psyche Series — CultCodex",
  description: "Cult of Psyche episodes grouped into series and recurring formats.",
};

export default async function SeriesPage() {
  const [series, aggregates] = await Promise.all([
    getSeries().catch(() => []),
    getSeriesAggregates().catch(() => ({ total: 0, totalEpisodes: 0 })),
  ]);

  const glanceItems = [
    { label: `${aggregates.total} series` },
    ...(aggregates.totalEpisodes > 0
      ? [{ label: `${aggregates.totalEpisodes} episodes across all series` }]
      : []),
  ];

  return (
    <>
    <PageHero cards={SECTION_CARDS.transmissions} tone="archive"
      title="Series"
      subtitle={
        series.length > 0
          ? `${series.length} series in the archive`
          : "Series and collections"
      }
    />
    <EntityGlanceBar items={glanceItems} />
    <div className="mx-auto max-w-7xl px-4 py-8">
      {series.length === 0 ? (
        <EmptyState
          message="No series catalogued yet"
          suggestion="Series will appear here once they are created"
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {series.map((s) => (
            <SeriesCard key={s.id} series={s} />
          ))}
        </div>
      )}
    </div>
    </>
  );
}
