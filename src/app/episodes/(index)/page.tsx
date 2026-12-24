import Link from "next/link";
import { getCounts, fmtEpisodeCount } from "@/lib/queries/stats";
import { episodesListCanonical, socialMetadata } from "@/lib/seo";
import { EpisodeRow } from "@/components/archive/episode-row";
import { EpisodeCalendar } from "@/components/archive/episode-calendar";
import { CardFan } from "@/components/ui/card-fan";
import { SECTION_CARDS } from "@/lib/card-art";
import { EmptyState } from "@/components/ui/empty-state";
import { SortFilterBar } from "@/components/archive/sort-filter-bar";
import { RandomEpisodeButton } from "@/components/archive/random-episode-button";
import { PaginationControls } from "@/components/ui/pagination-controls";
import {
  getEpisodeCards,
  getEpisodeCount,
  getEpisodeCountsByDay,
  parseContentTypeFilter,
  parseDay,
} from "@/lib/queries/episodes";
import { getEpisodeAggregates } from "@/lib/queries/stats";
import { getEraById } from "@/lib/eras";
import {
  DEFAULT_PAGE_SIZE,
  parsePage,
  paginationArgs,
  buildPaginationMeta,
} from "@/lib/pagination";

export const revalidate = 3600;

export async function generateMetadata({ searchParams }: EpisodesPageProps) {
  const params = await searchParams;
  // The list clamps an unfiltered page to the last one; count only when a page is asked for.
  const total = params.page ? await getEpisodeCount().catch(() => 0) : 0;
  const canonical = episodesListCanonical(params, total > 0 ? Math.ceil(total / DEFAULT_PAGE_SIZE) : undefined);
  const counts = await getCounts().catch(() => null);
  const title = "Cult of Psyche Episodes & Transcripts — CultCodex";
  const description = `Browse ${fmtEpisodeCount(counts?.episodes ?? 0)} searchable Cult of Psyche episodes with transcripts, topics, guests, and timestamps.`;
  return {
    alternates: { canonical },
    title,
    description,
    ...socialMetadata({
      title,
      description,
      path: canonical,
      image: { route: "/episodes", alt: "Episode Archive — CultCodex" },
    }),
  };
}

const SORT_OPTIONS = [
  { label: "Newest", value: "newest" },
  { label: "Oldest", value: "oldest" },
  { label: "A → Z", value: "az" },
];

const FILTER_OPTIONS = [
  { label: "Livestream", value: "livestream" },
  { label: "Original", value: "original" },
  { label: "Short", value: "short" },
];

interface EpisodesPageProps {
  searchParams: Promise<{ sort?: string; page?: string; filter?: string; day?: string; month?: string; era?: string; person?: string; topic?: string; transcript?: string }>;
}

function resolveSort(sort?: string): {
  orderBy: "episodeNumber" | "airDate" | "title";
  order: "asc" | "desc";
} {
  switch (sort) {
    case "oldest":
      return { orderBy: "airDate", order: "asc" };
    case "az":
      return { orderBy: "title", order: "asc" };
    default:
      // Default "newest" — sort by airDate desc for proper chronological order
      return { orderBy: "airDate", order: "desc" };
  }
}

export default async function EpisodesPage({
  searchParams,
}: EpisodesPageProps) {
  const params = await searchParams;
  const currentSort = params.sort ?? "newest";
  const { orderBy, order } = resolveSort(currentSort);
  const activeEraId = params.era && getEraById(params.era) ? params.era : undefined;
  const activeEra = activeEraId ? getEraById(activeEraId) : null;
  // /people/[slug] caps its appearance list; this is the full paginated view.
  const personSlug = params.person?.trim() || undefined;
  const topicSlug = params.topic?.trim() || undefined;
  const contentType = parseContentTypeFilter(params.filter);
  const transcribedOnly = params.transcript === "yes";
  const day = parseDay(params.day);

  /** This list with some params changed, back on its first page. */
  function listHref(changes: Record<string, string | undefined>) {
    const next = new URLSearchParams();
    for (const [key, value] of Object.entries({ ...params, page: undefined, ...changes })) {
      if (typeof value === "string" && value) next.set(key, value);
    }
    return next.size > 0 ? `/episodes?${next}` : "/episodes";
  }

  const [aggregates, totalCount] = await Promise.all([
    getEpisodeAggregates(),
    getEpisodeCount(undefined, activeEraId, personSlug, topicSlug, contentType, transcribedOnly, day),
  ]);

  const page = parsePage(params.page, Math.ceil(totalCount / DEFAULT_PAGE_SIZE));
  const { skip, take } = paginationArgs(page);

  // The calendar opens on the picked day's month, else the newest month.
  const { earliestDate, latestDate } = aggregates;
  const firstMonth = earliestDate?.toISOString().slice(0, 7);
  const lastMonth = latestDate?.toISOString().slice(0, 7);
  const askedMonth = parseDay(`${params.month ?? day?.slice(0, 7)}-01`)?.slice(0, 7);
  const month =
    askedMonth && firstMonth && lastMonth && askedMonth >= firstMonth && askedMonth <= lastMonth ? askedMonth : lastMonth;

  const [cards, dayCounts] = await Promise.all([
    getEpisodeCards({ take, skip, orderBy, order, eraId: activeEraId, personSlug, topicSlug, contentType, hasTranscript: transcribedOnly, day }),
    month ? getEpisodeCountsByDay(month) : null,
  ]);

  const paginationMeta = buildPaginationMeta(page, take, totalCount);

  // The archive always has episodes. Zero means it couldn't be read (wrong or
  // unreachable database) — never present that as the archive's size.
  const archiveUnavailable = aggregates.total === 0;

  // At most one of these narrows the list from another page's link.
  const scope = topicSlug
    ? { label: "On the topic", name: topicSlug.replace(/-/g, " "), href: `/topics/${topicSlug}` }
    : personSlug
      ? { label: "With", name: personSlug.replace(/-/g, " "), href: `/people/${personSlug}` }
      : activeEra
        ? { label: "From the era", name: activeEra.label, href: `/eras/${activeEra.id}` }
        : null;

  const heading = day ? longDate.format(new Date(`${day}T00:00:00Z`)) : scope ? "Matching episodes" : "Every night";

  return (
    <div className="mx-auto max-w-7xl px-5 pb-24 pt-12">
      <div className="flex flex-wrap items-center justify-between gap-x-12 gap-y-7">
        <div className="min-w-0">
      <h1 className="heading-1">{archiveUnavailable ? "Episodes" : `${aggregates.total.toLocaleString("en-US")} episodes`}</h1>
      {earliestDate && latestDate && (
        <p className="mt-6 text-xl leading-normal">
          {longDate.format(earliestDate)} to {longDate.format(latestDate)}. Pick a night, or read down the list.
        </p>
      )}
        </div>
        <CardFan slugs={SECTION_CARDS.transmissions} eager className="shrink-0" />
      </div>

      {archiveUnavailable ? (
        <EmptyState
          message="The archive can't be read right now"
          suggestion="Episodes will be back shortly. Try again in a few minutes."
        />
      ) : (
        <div className="mt-11 flex flex-wrap items-start gap-x-16 gap-y-11">
          {month && dayCounts && (
            <EpisodeCalendar
              month={month}
              counts={dayCounts}
              selectedDay={day}
              dayHref={(value) => listHref({ day: value, month: value ? undefined : month })}
              earlierHref={firstMonth && month > firstMonth ? listHref({ month: shiftMonth(month, -1), day: undefined }) : null}
              laterHref={lastMonth && month < lastMonth ? listHref({ month: shiftMonth(month, 1), day: undefined }) : null}
            />
          )}

          <section aria-labelledby="list-heading" className="min-w-0 flex-[2] basis-[520px] max-sm:basis-full">
            <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
              <h2 id="list-heading" className="text-[44px] leading-none">
                {heading}
              </h2>
              <RandomEpisodeButton />
            </div>
            {(scope || day) && (
              <p className="mt-3 text-lg">
                {scope && (
                  <>
                    {scope.label}{" "}
                    <Link href={scope.href} className="press-link font-semibold">
                      {scope.name}
                    </Link>
                    .{" "}
                  </>
                )}
                {totalCount.toLocaleString("en-US")} {totalCount === 1 ? "episode" : "episodes"}.{" "}
                <Link href="/episodes" className="press-link font-semibold">
                  Show every night
                </Link>
              </p>
            )}
            <div className="mt-2 flex flex-wrap items-center gap-x-10">
              <SortFilterBar
                basePath="/episodes"
                sortOptions={SORT_OPTIONS}
                currentSort={currentSort}
                filterLabel="Type"
                filterOptions={FILTER_OPTIONS}
                currentFilter={contentType}
              />
              <Link
                href={listHref({ transcript: transcribedOnly ? undefined : "yes" })}
                aria-current={transcribedOnly ? "true" : undefined}
                className="inline-flex min-h-11 items-center text-lg font-semibold decoration-press-red decoration-3 underline-offset-8 hover:text-evidence aria-[current=true]:underline"
              >
                Transcribed only
              </Link>
              <Link href="/eras" className="inline-flex min-h-11 items-center text-lg font-semibold hover:text-evidence">
                Browse by era
              </Link>
            </div>

            <div className="mt-3 border-t-3 border-ink">
              {cards.length === 0 ? (
                <p className="py-6 text-lg">
                  No episodes match these settings.{" "}
                  <Link href="/episodes" className="press-link font-semibold">
                    Show every night
                  </Link>
                </p>
              ) : (
                cards.map((ep) => <EpisodeRow key={ep.id} episode={ep} />)
              )}
            </div>
            <PaginationControls meta={paginationMeta} basePath="/episodes" />
          </section>
        </div>
      )}
    </div>
  );
}

const longDate = new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });

/** "2026-12" moved by a number of months. */
function shiftMonth(month: string, by: number): string {
  const [y, m] = month.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1 + by, 1)).toISOString().slice(0, 7);
}
