import Link from "next/link";
import { PageHero } from "@/components/ui/page-hero";
import { SECTION_CARDS } from "@/lib/card-art";
import { EntityGlanceBar } from "@/components/ui/entity-glance-bar";
import { LoreCard } from "@/components/archive/lore-card";
import { EmptyState } from "@/components/ui/empty-state";
import { SortFilterBar } from "@/components/archive/sort-filter-bar";
import { PaginationControls } from "@/components/ui/pagination-controls";
import { getLoreEntries, getLoreCount } from "@/lib/queries/lore";
import { getLoreAggregates, getArchiveLastUpdated } from "@/lib/queries/stats";
import { formatRelativeDate } from "@/lib/format/date";
import {
  DEFAULT_PAGE_SIZE,
  parsePage,
  paginationArgs,
  buildPaginationMeta,
} from "@/lib/pagination";
import type { CanonStatus } from "@/generated/prisma/client";
import { collectionPageJsonLd, jsonLdScript, socialMetadata } from "@/lib/seo";

export const revalidate = 600;

export const metadata = {
  title: "Cult of Psyche Lore, Myths & Inside Jokes — CultCodex",
  description: "The concepts, doctrines, myths and memes of Cult of Psyche: every recurring idea and inside reference, catalogued and linked to its episodes.",
  alternates: { canonical: "/lore" },
  ...socialMetadata({
    title: "Cult of Psyche Lore, Myths & Inside Jokes — CultCodex",
    description: "The concepts, doctrines, myths, and inside references of the Cult of Psyche, each linked to the episodes where it comes up.",
    path: "/lore",
  }),
};

const SORT_OPTIONS = [
  { label: "A → Z", value: "az" },
  { label: "Z → A", value: "za" },
];

const FILTER_OPTIONS = [
  { label: "Canonical", value: "canonical" },
  { label: "Speculative", value: "speculative" },
  { label: "Community Myth", value: "community_myth" },
];

interface LorePageProps {
  searchParams: Promise<{ sort?: string; filter?: string; page?: string }>;
}

export default async function LorePage({ searchParams }: LorePageProps) {
  const params = await searchParams;
  const currentSort = params.sort ?? "az";
  const currentFilter = params.filter;

  const canonFilter =
    currentFilter && currentFilter !== "all"
      ? (currentFilter as CanonStatus)
      : undefined;

  const [totalCount, aggregates, lastUpdated] = await Promise.all([
    getLoreCount({ canon: canonFilter }),
    getLoreAggregates(),
    getArchiveLastUpdated(),
  ]);
  const page = parsePage(params.page, Math.ceil(totalCount / DEFAULT_PAGE_SIZE));
  const { skip, take } = paginationArgs(page);

  const entries = await getLoreEntries({ take, skip, canon: canonFilter });

  const sorted = [...entries].sort((a, b) => {
    if (currentSort === "za") {
      return b.title.localeCompare(a.title);
    }
    return a.title.localeCompare(b.title);
  });

  const paginationMeta = buildPaginationMeta(page, take, totalCount);

  const glanceItems = [
    { label: `${aggregates.total} lore entries` },
    ...(aggregates.canonical > 0 ? [{ label: `${aggregates.canonical} canonical` }] : []),
    ...(aggregates.speculative > 0 ? [{ label: `${aggregates.speculative} speculative` }] : []),
    ...(aggregates.communityMyth > 0 ? [{ label: `${aggregates.communityMyth} community myth${aggregates.communityMyth !== 1 ? "s" : ""}` }] : []),
    ...(lastUpdated ? [{ label: `Updated ${formatRelativeDate(lastUpdated)}` }] : []),
  ];

  return (
    <>
    {page === 1 && sorted.length > 0 && (
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdScript(
            collectionPageJsonLd({
              name: "Lore — CultCodex",
              description: metadata.description,
              path: "/lore",
              items: sorted.map((e) => ({ name: e.title, path: `/lore/${e.slug}` })),
            })
          ),
        }}
      />
    )}
    <PageHero cards={SECTION_CARDS.lore} tone="myth"
      title="Lore archive"
      subtitle="Concepts, doctrines, myths, and memes"
    />
    <EntityGlanceBar items={glanceItems} />
    <div className="mx-auto max-w-7xl px-5 py-8">
      {/* Psychenomicon Gateway */}
      <Link
        href="/lore/psychenomicon"
        className="group mb-8 block"
      >
        <div className="rounded-[20px] bg-press-pale px-8 py-7 text-press-ink">
          <h2 className="text-[40px]">The Psychenomicon</h2>
          <p className="mt-3 max-w-[56ch] text-lg leading-normal">
            &ldquo;In the beginning, there was static. Then a voice cut through the noise.&rdquo; The forbidden
            chronicle of every soul, saga, and spectacle from the Panelverse.
          </p>
          <p className="mt-3 text-lg font-bold underline underline-offset-4 group-hover:text-press-blue">Open the chronicle</p>
        </div>
      </Link>

      <SortFilterBar
        basePath="/lore"
        sortOptions={SORT_OPTIONS}
        currentSort={currentSort}
        filterLabel="Canon"
        filterOptions={FILTER_OPTIONS}
        currentFilter={currentFilter}
      />

      {sorted.length === 0 ? (
        <EmptyState message="No lore entries match the current filters" />
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-2">
            {sorted.map((entry) => (
              <LoreCard
                key={entry.id}
                lore={{
                  title: entry.title,
                  slug: entry.slug,
                  category: entry.category,
                  summary: entry.summary,
                  canonStatus: entry.canonStatus,
                  episodeCount: entry.episodes.length,
                  personCount: entry.people.length,
                }}
              />
            ))}
          </div>
          <PaginationControls meta={paginationMeta} basePath="/lore" />
        </>
      )}
    </div>
    </>
  );
}
