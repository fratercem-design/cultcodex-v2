
import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { ERAS, getEraById } from "@/lib/eras";
import { fetchEraStats } from "@/lib/queries/eras";
import { fetchRelationshipGraph } from "@/lib/queries/graph";
import { RelationshipGraph } from "@/components/graph/relationship-graph";
import { buildMetadata } from "@/lib/seo";
import { PageHero } from "@/components/ui/page-hero";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { SectionCard } from "@/components/ui/section-card";
import { BarList } from "@/components/stats/bar-list";

export const revalidate = 3600;

export async function generateStaticParams() {
  return ERAS.map((era) => ({ eraId: era.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ eraId: string }>;
}): Promise<Metadata> {
  const { eraId } = await params;
  const era = getEraById(eraId);
  if (!era) return {};
  return buildMetadata({
    title: `${era.label} — Eras`,
    description: era.description,
    path: `/eras/${era.id}`,
  });
}

export default async function EraDetailPage({
  params,
}: {
  params: Promise<{ eraId: string }>;
}) {
  const { eraId } = await params;
  const era = getEraById(eraId);
  if (!era) notFound();

  const eraIndex = ERAS.findIndex((e) => e.id === era.id);
  const dateStart = new Date(era.dateStart);
  const dateEnd = era.dateEnd ? new Date(era.dateEnd) : null;

  const startYear = era.dateStart.slice(0, 4);
  const endYear = era.dateEnd ? era.dateEnd.slice(0, 4) : null;
  const rangeLabel = endYear && endYear !== startYear
    ? `${startYear} — ${endYear}`
    : endYear === startYear
    ? startYear
    : `${startYear} — ongoing`;

  const [stats, graphData] = await Promise.all([
    fetchEraStats(era.id).catch(() => null),
    fetchRelationshipGraph(2, {
      eraDateStart: dateStart,
      eraDateEnd: dateEnd ?? undefined,
    }).catch(() => ({ nodes: [], edges: [] })),
  ]);

  const prevEra = eraIndex > 0 ? ERAS[eraIndex - 1] : null;
  const nextEra = eraIndex < ERAS.length - 1 ? ERAS[eraIndex + 1] : null;

  return (
    <>
      <PageHero
        tone="archive"
        title={era.label}
        subtitle={
          <>
            {rangeLabel}. {era.description}
          </>
        }
      />
    <div className="mx-auto max-w-7xl px-5 py-10 space-y-12">
      <Breadcrumbs items={[{ label: "Eras", href: "/eras" }, { label: era.label }]} />

      {/* ── Stats Row ──────────────────────────────────────────────── */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {[
            { n: stats.episodeCount, label: "episodes" },
            { n: stats.uniqueGuests, label: "recurring guests" },
            { n: stats.archetypeDistribution.length, label: "archetypes present" },
          ].map((s) => (
            <div
              key={s.label}
              className="border-t-2 border-ink pt-4 pb-5 space-y-1"
            >
              <p className="font-gothic text-[44px] font-semibold leading-none">
                {s.n.toLocaleString("en-US")}
              </p>
              <p className="font-mono text-[12px] uppercase text-text-muted">
                {s.label}
              </p>
            </div>
          ))}
        </div>
      )}

      {stats && (
        <div className="grid gap-x-12 gap-y-10 lg:grid-cols-2">
          <SectionCard title="Guests in this era">
            <BarList
              rows={stats.topGuests.map((g) => ({ href: `/people/${g.slug}`, label: g.name, count: g.appearances }))}
              empty="No guests recorded in this era yet."
            />
          </SectionCard>
          <SectionCard title="Archetypes in this era">
            <BarList
              rows={stats.archetypeDistribution.map((a) => ({ label: a.archetype, count: a.count }))}
              empty="No archetypes assigned in this era yet."
            />
          </SectionCard>
        </div>
      )}

      {/* ── Relationship Graph ─────────────────────────────────────── */}
      <section className="space-y-5">
        <div className="flex items-baseline justify-between gap-4 flex-wrap">
          <div className="space-y-1">
            <h2 className="font-display text-[34px] font-bold text-ink">
              Relationships in this era
            </h2>
          </div>
          <Link
            href={`/graph?era=${era.id}`}
            className="font-mono text-[12px] uppercase text-text-muted hover:text-text-primary transition-colors inline-flex items-center gap-1"
          >
            Full graph view
          </Link>
        </div>

        {graphData.nodes.length > 0 ? (
          <RelationshipGraph nodes={graphData.nodes} edges={graphData.edges} />
        ) : (
          <div className="border-t-2 border-ink pt-4 pb-5">
            <p className="font-mono text-sm text-text-muted">
              Not enough co-appearances in this era to render a network.
            </p>
          </div>
        )}
      </section>

      {/* ── CTA Row ────────────────────────────────────────────────── */}
      <div className="flex flex-wrap gap-3 pt-2">
        <Link
          href={`/episodes?era=${era.id}`}
          className="press-btn press-btn-sm border-2 border-ink text-ink hover:bg-press-pale gap-2"
        >
          Browse all episodes in this era
        </Link>
        <Link
          href={`/search/deep?era=${era.id}`}
          className="press-btn press-btn-sm border-2 border-ink text-ink hover:bg-press-pale gap-2"
        >
          Deep search in this era
        </Link>
      </div>

      {/* ── Era Pagination ─────────────────────────────────────────── */}
      <div className="flex items-center justify-between gap-4 pt-4 border-t border-border">
        {prevEra ? (
          <Link
            href={`/eras/${prevEra.id}`}
            className="flex items-center gap-2 font-mono text-[12px] uppercase text-text-muted hover:text-text-primary transition-colors"
          >
            <span aria-hidden>←</span>
            <span>
              <span className="block text-text-muted text-[12px]">Previous era</span>
              {prevEra.sigil} {prevEra.label}
            </span>
          </Link>
        ) : (
          <div />
        )}
        {nextEra ? (
          <Link
            href={`/eras/${nextEra.id}`}
            className="flex items-center gap-2 text-right font-mono text-[12px] uppercase text-text-muted hover:text-text-primary transition-colors"
          >
            <span>
              <span className="block text-text-muted text-[12px]">Next era</span>
              {nextEra.sigil} {nextEra.label}
            </span>
          </Link>
        ) : (
          <div />
        )}
      </div>

    </div>
    </>
  );
}
