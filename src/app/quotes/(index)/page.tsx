import Link from "next/link";
import { PageHero } from "@/components/ui/page-hero";
import { SECTION_CARDS } from "@/lib/card-art";
import { EntityGlanceBar } from "@/components/ui/entity-glance-bar";
import { EmptyState } from "@/components/ui/empty-state";
import { PaginationControls } from "@/components/ui/pagination-controls";
import { SectionCard } from "@/components/ui/section-card";
import { StatusBadge } from "@/components/ui/status-badge";
import { QuoteHighlightCard } from "@/components/episodes/quote-highlight-card";
import { getQuotes, getQuoteCount, getTopSpeakers } from "@/lib/queries/quotes";
import { getArchiveLastUpdated } from "@/lib/queries/stats";
import { getSavedQuoteIds } from "@/lib/queries/codex";
import { getQuoteReactionCountsBatch } from "@/lib/queries/quote-reactions";
import { getCurrentUser } from "@/lib/auth";
import { SaveQuoteButton } from "@/components/codex/save-quote-button";
import { formatRelativeDate } from "@/lib/format/date";
import {
  DEFAULT_PAGE_SIZE,
  parsePage,
  paginationArgs,
  buildPaginationMeta,
} from "@/lib/pagination";

export const revalidate = 300;

export const metadata = {
  alternates: { canonical: "/quotes" },
  title: "Cult of Psyche Quotes — CultCodex",
  description: "Notable quotes from Cult of Psyche episodes, searchable by speaker and linked to the moment they were said.",
};

interface QuotesPageProps {
  searchParams: Promise<{ page?: string; q?: string; speaker?: string }>;
}

export default async function QuotesPage({ searchParams }: QuotesPageProps) {
  const params = await searchParams;
  const search = params.q?.trim() ?? "";
  const speakerFilter = params.speaker?.trim() ?? "";

  const [totalCount, topSpeakers, lastUpdated] = await Promise.all([
    getQuoteCount({ search: search || undefined, speakerSlug: speakerFilter || undefined }),
    getTopSpeakers(20),
    getArchiveLastUpdated(),
  ]);

  const page = parsePage(params.page, Math.ceil(totalCount / DEFAULT_PAGE_SIZE));
  const { skip, take } = paginationArgs(page);

  const quotes = await getQuotes({
    take,
    skip,
    search: search || undefined,
    speakerSlug: speakerFilter || undefined,
  });

  // /codex save state — mark which quotes the current user has already saved.
  const user = await getCurrentUser();
  const quoteIds = quotes.map((q) => q.id);
  const [savedIds, reactionMap] = await Promise.all([
    getSavedQuoteIds(user?.id ?? null, quoteIds),
    getQuoteReactionCountsBatch(quoteIds, user?.id),
  ]);

  const allQuoteCount = search || speakerFilter
    ? await getQuoteCount()
    : totalCount;

  const paginationMeta = buildPaginationMeta(page, take, totalCount);

  const activeSpeaker = speakerFilter
    ? topSpeakers.find((s) => s.slug === speakerFilter)
    : null;

  const subtitleParts: string[] = [];
  if (search) subtitleParts.push(`matching "${search}"`);
  if (activeSpeaker) subtitleParts.push(`by ${activeSpeaker.displayName}`);
  const subtitle = subtitleParts.length > 0
    ? `${totalCount.toLocaleString("en-US")} quotes ${subtitleParts.join(" ")}`
    : `${allQuoteCount.toLocaleString("en-US")} notable quotes from the archive`;

  const glanceItems = [
    { label: `${allQuoteCount.toLocaleString("en-US")} quotes` },
    { label: `${topSpeakers.length} speakers` },
    ...(lastUpdated ? [{ label: `Updated ${formatRelativeDate(lastUpdated)}` }] : []),
  ];

  // Build pagination basePath with filters preserved
  const filterParams = new URLSearchParams();
  if (search) filterParams.set("q", search);
  if (speakerFilter) filterParams.set("speaker", speakerFilter);
  const basePath = filterParams.toString()
    ? `/quotes?${filterParams.toString()}`
    : "/quotes";

  return (
    <>
      <PageHero cards={SECTION_CARDS.codex} tone="archive"
        title="Quotes"
        subtitle={subtitle}
    />
      <EntityGlanceBar items={glanceItems} />
      <div className="mx-auto max-w-7xl px-5 py-8">
        <div className="grid gap-6 lg:grid-cols-4">
          {/* Main content */}
          <div className="lg:col-span-3">
            {/* Search bar */}
            <form action="/quotes" method="get" className="mb-5">
              {speakerFilter && (
                <input type="hidden" name="speaker" value={speakerFilter} />
              )}
              <div className="flex gap-2">
                <input
                  type="text"
                  name="q"
                  defaultValue={search}
                  placeholder="Search quotes by keyword or phrase..."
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

            {/* Active filters */}
            {(search || speakerFilter) && (
              <div className="mb-4 flex flex-wrap items-center gap-2">
                <span className="font-mono text-[12px] text-text-muted uppercase">Filters:</span>
                {search && (
                  <Link
                    href={speakerFilter ? `/quotes?speaker=${speakerFilter}` : "/quotes"}
                    className="press-btn press-btn-sm border-2 border-ink text-ink hover:bg-press-pale gap-1"
                  >
                    &ldquo;{search}&rdquo; ✕
                  </Link>
                )}
                {activeSpeaker && (
                  <Link
                    href={search ? `/quotes?q=${encodeURIComponent(search)}` : "/quotes"}
                    className="press-btn press-btn-sm bg-press-ink text-white hover:bg-press-blue gap-1"
                  >
                    {activeSpeaker.displayName} ✕
                  </Link>
                )}
                <Link
                  href="/quotes"
                  className="font-mono text-[12px] text-text-muted hover:text-accent-crimson-text underline underline-offset-4"
                >
                  Clear all
                </Link>
              </div>
            )}

            {/* Quote list */}
            {quotes.length === 0 ? (
              <EmptyState
                message={search ? `No quotes match "${search}"` : "No quotes found"}
                suggestion={search ? "Try a different search term" : "Quotes are extracted during AI enrichment"}
              />
            ) : (
              <>
                <div className="space-y-4">
                  {quotes.map((quote) => (
                    <div key={quote.id}>
                      <QuoteHighlightCard
                        id={quote.id}
                        text={quote.text}
                        speakerName={quote.speaker?.displayName}
                        speakerAvatarUrl={quote.speaker?.avatarUrl}
                        speakerSlug={quote.speaker?.slug}
                        speakerType={quote.speaker?.personType}
                        timestampSeconds={quote.timestampSeconds}
                        reactions={reactionMap.get(quote.id)}
                        isAuthenticated={Boolean(user)}
                      />
                      {/* Episode context link + save button */}
                      <div className="mt-1 flex items-center justify-between gap-2">
                        {quote.episode ? (
                          <div className="flex items-center gap-2 min-w-0">
                                                        <Link
                              href={`/episodes/${quote.episode.slug}`}
                              className="line-clamp-1 text-[17px] text-ink-2 underline underline-offset-4"
                            >
                              {quote.episode.episodeNumber != null && `EP ${quote.episode.episodeNumber}: `}
                              {quote.episode.title}
                            </Link>
                          </div>
                        ) : (
                          <span />
                        )}
                        <SaveQuoteButton
                          quoteId={quote.id}
                          initialSaved={savedIds.has(quote.id)}
                          isAuthenticated={!!user}
                          size="sm"
                        />
                      </div>
                    </div>
                  ))}
                </div>
                <PaginationControls meta={paginationMeta} basePath={basePath} />
              </>
            )}
          </div>

          {/* Sidebar — Top Speakers */}
          <div className="space-y-6">
            <SectionCard title="Most quoted">
              <div className="space-y-1">
                {topSpeakers.map((speaker) => (
                  <Link
                    key={speaker.slug}
                    href={search ? `/quotes?q=${encodeURIComponent(search)}&speaker=${speaker.slug}` : `/quotes?speaker=${speaker.slug}`}
                    aria-current={speakerFilter === speaker.slug ? "true" : undefined}
                    className="flex min-h-12 items-center justify-between gap-3 border-b border-line-strong text-lg font-semibold hover:text-evidence aria-[current]:text-evidence"
                  >
                    {speaker.displayName}
                    <span className="tabular-nums">{speaker.quoteCount}</span>
                  </Link>
                ))}
              </div>
            </SectionCard>

            <SectionCard title="Browse by">
              {[
                ["/people", "People"],
                ["/episodes", "Episodes"],
                ["/transcripts", "Transcripts"],
              ].map(([href, label]) => (
                <Link key={href} href={href} className="flex min-h-12 items-center border-b border-line-strong text-lg font-semibold hover:text-evidence">
                  {label}
                </Link>
              ))}
            </SectionCard>
          </div>
        </div>
      </div>
    </>
  );
}
