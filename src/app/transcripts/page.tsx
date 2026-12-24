
import Link from "next/link";
import { PageHero } from "@/components/ui/page-hero";
import { SECTION_CARDS } from "@/lib/card-art";
import { EntityGlanceBar } from "@/components/ui/entity-glance-bar";
import { EmptyState } from "@/components/ui/empty-state";
import { PaginationControls } from "@/components/ui/pagination-controls";
import { StatusBadge } from "@/components/ui/status-badge";
import { SectionCard } from "@/components/ui/section-card";
import {
  getEpisodesWithTranscripts,
  getEpisodesWithTranscriptsCount,
  searchWithinTranscripts,
  getTranscriptStats,
} from "@/lib/queries/transcripts";
import {
  DEFAULT_PAGE_SIZE,
  parsePage,
  paginationArgs,
  buildPaginationMeta,
} from "@/lib/pagination";
import { formatDate } from "@/lib/format/date";
import { formatDuration } from "@/lib/format/duration";
import { formatSeconds } from "@/lib/format/duration";

export const revalidate = 600;

export const metadata = {
  alternates: { canonical: "/transcripts" },
  title: "Transcripts — CultCodex",
  description: "Search and browse episode transcripts from the Cult of Psyche archive",
};

interface TranscriptsPageProps {
  searchParams: Promise<{ q?: string; page?: string }>;
}

export default async function TranscriptsPage({ searchParams }: TranscriptsPageProps) {
  const params = await searchParams;
  const query = params.q?.trim() ?? "";
  const isSearch = query.length > 0;

  const stats = await getTranscriptStats();

  const glanceItems = [
    { label: `${stats.episodeCount} transcribed episodes` },
    { label: `${stats.totalSegments.toLocaleString("en-US")} segments` },
  ];

  if (isSearch) {
    const totalCount = (await searchWithinTranscripts(query, { take: 0, skip: 0 })).totalCount;
    const page = parsePage(params.page, Math.ceil(totalCount / DEFAULT_PAGE_SIZE));
    const { skip, take } = paginationArgs(page);
    const results = await searchWithinTranscripts(query, { take, skip });
    const paginationMeta = buildPaginationMeta(page, take, results.totalCount);

    return (
      <>
        <PageHero cards={SECTION_CARDS.search} tone="archive"
          title="Transcripts"
          subtitle={`${results.totalCount.toLocaleString("en-US")} result${results.totalCount !== 1 ? "s" : ""} for "${query}"`}
        />
        <EntityGlanceBar items={glanceItems} />
        <div className="mx-auto max-w-7xl px-5 py-8">
          <TranscriptSearchBox defaultValue={query} />

          {results.hits.length === 0 ? (
            <EmptyState
              message={`No transcript segments match "${query}"`}
              suggestion="Try a different search term or browse the full directory below"
            />
          ) : (
            <>
              <div className="mb-4 flex items-center gap-2">
                <span className="font-mono text-xs text-text-muted">
                  Showing {skip + 1}–{Math.min(skip + take, results.totalCount)} of {results.totalCount.toLocaleString("en-US")} matches
                </span>
                <Link
                  href="/transcripts"
                  className="ml-auto font-mono text-xs text-accent-cyan underline underline-offset-4"
                >
                  Clear search
                </Link>
              </div>
              <div className="space-y-2">
                {results.hits.map((hit) => (
                  <Link
                    key={hit.segmentId}
                    href={`/episodes/${hit.episodeSlug}?tab=transcript&t=${hit.startSeconds}`}
                    className="border-t-2 border-ink pt-4 pb-5 group block"
                  >
                    <div className="mb-1 flex items-center gap-2">
                      <span className="font-mono text-[12px] text-accent-gold-text">
                        {hit.episodeNumber != null ? `EP ${hit.episodeNumber}` : "Episode"}
                      </span>
                      <span className="text-sm font-medium text-text-primary group-hover:text-accent-gold-text transition-colors">
                        {hit.episodeTitle}
                      </span>
                      <span className="ml-auto font-mono text-[12px] text-accent-cyan">
                        {formatSeconds(hit.startSeconds)}
                      </span>
                    </div>
                    <div className="flex items-start gap-2">
                      {hit.speakerLabel && (
                        <StatusBadge label={hit.speakerLabel} variant="gold" />
                      )}
                      <p className="text-sm leading-relaxed text-text-muted line-clamp-2">
                        {hit.text}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
              <PaginationControls meta={paginationMeta} basePath="/transcripts" />
            </>
          )}
        </div>
      </>
    );
  }

  // ── Directory mode ───────────────────────────────────────────────
  const totalCount = await getEpisodesWithTranscriptsCount();
  const page = parsePage(params.page, Math.ceil(totalCount / DEFAULT_PAGE_SIZE));
  const { skip, take } = paginationArgs(page);
  const episodes = await getEpisodesWithTranscripts({ take, skip });
  const paginationMeta = buildPaginationMeta(page, take, totalCount);

  return (
    <>
      <PageHero cards={SECTION_CARDS.search} tone="archive"
        title="Transcripts"
        subtitle="Search every word spoken across the archive"
      />
      <EntityGlanceBar items={glanceItems} />
      <div className="mx-auto max-w-7xl px-5 py-8">
        {/* Search prominently at top */}
        <SectionCard title="Search Transcripts">
          <p className="mb-3 text-xs text-text-muted">
            Search across all {stats.totalSegments.toLocaleString("en-US")} transcript segments from {stats.episodeCount} episodes.
          </p>
          <TranscriptSearchBox defaultValue="" />
        </SectionCard>

        {/* Quick stats */}
        <div className="mt-6 mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <StatCard icon="🎤" label="Episodes" value={stats.episodeCount} />
          <StatCard icon="📄" label="Segments" value={stats.totalSegments} />
          <StatCard icon="📖" label="Page" value={`${page} / ${Math.ceil(totalCount / take)}`} />
          <StatCard icon="🔍" label="Searchable" value="100%" />
        </div>

        {/* Episode directory */}
        <h2 className="mb-4 font-display text-[34px] font-bold text-ink">
          Episode Directory
        </h2>

        {episodes.length === 0 ? (
          <EmptyState
            message="No transcripts available yet"
            suggestion="Transcripts will appear here once episodes are processed"
          />
        ) : (
          <>
            <div className="space-y-2">
              {episodes.map((ep) => (
                <Link
                  key={ep.id}
                  href={`/episodes/${ep.slug}?tab=transcript`}
                  className="border-t-2 border-ink pt-4 pb-5 group block"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-8 w-12 items-center justify-center rounded bg-accent-gold/10 font-mono text-xs font-bold text-accent-gold-text">
                      {ep.episodeNumber != null ? `#${ep.episodeNumber}` : "—"}
                    </span>
                    <div className="min-w-0 flex-1">
                      <span className="text-sm font-medium text-text-primary group-hover:text-accent-gold-text transition-colors line-clamp-1">
                        {ep.title}
                      </span>
                      <div className="mt-1 flex flex-wrap items-center gap-1.5">
                        <StatusBadge label={`${ep.segmentCount} seg`} variant="cyan" />
                        {ep.duration && (
                          <StatusBadge label={formatDuration(ep.duration)} variant="muted" />
                        )}
                        {ep.speakers.slice(0, 3).map((speaker) => (
                          <StatusBadge key={speaker} label={speaker} variant="gold" />
                        ))}
                        {ep.speakers.length > 3 && (
                          <StatusBadge label={`+${ep.speakers.length - 3}`} variant="muted" />
                        )}
                      </div>
                    </div>
                    <span className="hidden sm:block font-mono text-[12px] text-text-muted whitespace-nowrap">
                      {formatDate(ep.airDate)}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
            <PaginationControls meta={paginationMeta} basePath="/transcripts" />
          </>
        )}
      </div>
    </>
  );
}

// ── Search box ────────────────────────────────────────────────────
function TranscriptSearchBox({ defaultValue }: { defaultValue: string }) {
  return (
    <form action="/transcripts" method="get">
      <div className="flex gap-2">
        <input
          type="text"
          name="q"
          defaultValue={defaultValue}
          placeholder="Search by keyword, name, or phrase..."
          className="press-input flex-1"
        />
        <button
          type="submit"
          className="press-btn press-btn-sm border-2 border-ink text-ink hover:bg-press-pale"
        >
          Search
        </button>
      </div>
    </form>
  );
}

// ── Stat card ─────────────────────────────────────────────────────
function StatCard({ icon, label, value }: { icon: string; label: string; value: string | number }) {
  return (
    <div className="border-t-2 border-ink pt-4 pb-5">
      <span className="text-lg">{icon}</span>
      <p className="mt-1 font-mono text-lg font-bold text-accent-cyan">
        {typeof value === "number" ? value.toLocaleString("en-US") : value}
      </p>
      <p className="font-mono text-[12px] text-text-muted uppercase">{label}</p>
    </div>
  );
}
