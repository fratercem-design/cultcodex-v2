
import { fetchRelationshipGraph } from "@/lib/queries/graph";
import { RelationshipGraph } from "@/components/graph/relationship-graph";
import Link from "next/link";
import type { Metadata } from "next";
import { ERAS, getEraById } from "@/lib/eras";
import { PageHero } from "@/components/ui/page-hero";

export const revalidate = 3600;

export const metadata: Metadata = {
  alternates: { canonical: "/graph" },
  title: "Relationship Map — CultCodex",
  description:
    "Dynamic map of every recurring Cult of Psyche figure — who appeared with whom, how often, and what orbits formed. Click any node to focus their connections.",
};

export default async function GraphPage({
  searchParams,
}: {
  searchParams: Promise<{ era?: string }>;
}) {
  const { era: eraParam } = await searchParams;
  const activeEra = eraParam && getEraById(eraParam) ? getEraById(eraParam) : null;

  const dateStart = activeEra ? new Date(activeEra.dateStart) : undefined;
  const dateEnd = activeEra?.dateEnd ? new Date(activeEra.dateEnd) : undefined;

  const { nodes, edges, totalEpisodes } = await fetchRelationshipGraph(2, {
    eraDateStart: dateStart,
    eraDateEnd: dateEnd,
  });

  const totalPeople = nodes.length;
  const totalConnections = edges.length;

  return (
    <>
      <PageHero
        tone="archive"
        title={activeEra ? `The network: ${activeEra.label}` : "The network"}
        subtitle={`${totalPeople.toLocaleString("en-US")} recurring people and ${totalConnections.toLocaleString("en-US")} connections across ${totalEpisodes.toLocaleString("en-US")} episodes. A larger circle means more episodes. A thicker line means more episodes together.`}
      />
    <div className="mx-auto max-w-7xl px-5 py-10 space-y-8">

      {/* ── Era Filter Tabs ────────────────────────────────────────────── */}
      <div className="flex flex-wrap items-center gap-2">
        <Link
          href="/graph"
          className={`press-btn press-btn-sm ${!activeEra ? "bg-press-ink text-white" : "border-2 border-ink hover:bg-press-pale"}`}
        >
          All time
        </Link>
        {ERAS.map((era) => {
          const isActive = activeEra?.id === era.id;
          return (
            <Link
              key={era.id}
              href={`/graph?era=${era.id}`}
              className={`press-btn press-btn-sm ${isActive ? "bg-press-ink text-white" : "border-2 border-ink hover:bg-press-pale"}`}
            >
              {era.label}
            </Link>
          );
        })}
        {activeEra && (
          <Link
            href={`/eras/${activeEra.id}`}
            className="ml-auto font-mono text-[12px] text-text-muted hover:text-text-muted transition-colors underline underline-offset-4"
          >
            Era detail
          </Link>
        )}
      </div>

      {/* ── Graph ──────────────────────────────────────────────────────── */}
      <RelationshipGraph nodes={nodes} edges={edges} />

      {/* ── Footer ─────────────────────────────────────────────────────── */}
      <div className="border-t-2 border-ink pt-4 pb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="font-mono text-[12px] text-text-muted leading-relaxed max-w-lg">
          Connections show people who appeared together in published episodes
          {activeEra ? ` during ${activeEra.label}` : ""}.
          Archetype coloring comes from Psychenomicon analysis where available.
          Isolated figures (one-time guests) are hidden.
        </p>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/graph/path"
            className="press-btn press-btn-sm border-2 border-ink text-ink hover:bg-press-pale gap-1"
          >
            Find a path
          </Link>
          <Link
            href="/people"
            className="press-btn press-btn-sm border-2 border-ink text-ink hover:bg-press-pale gap-1"
          >
            All people
          </Link>
          <Link
            href="/eras"
            className="press-btn press-btn-sm border-2 border-ink text-ink hover:bg-press-pale gap-1"
          >
            Eras
          </Link>
          <Link
            href="/psychenomicon/entities"
            className="press-btn press-btn-sm border-2 border-ink text-ink hover:bg-press-pale gap-1"
          >
            Psychenomicon
          </Link>
        </div>
      </div>
    </div>
    </>
  );
}
