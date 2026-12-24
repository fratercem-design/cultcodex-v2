import { trustedSummary } from "@/lib/format/speculative-summary";
export const dynamic = "force-dynamic";

import Link from "next/link";
import { globalSearch } from "@/lib/queries/search";
import type { SearchFilters } from "@/lib/queries/search";
import { EpisodeRow } from "@/components/archive/episode-row";
import { PERSON_TYPE_LABEL } from "@/lib/people/person-type";
import type { PersonType } from "@/generated/prisma/client";
import { formatSeconds } from "@/lib/format/duration";
import { SearchInput } from "@/components/search/search-input";
import { QuoteShareButton } from "@/components/quotes/share-button";
import { PaginationControls } from "@/components/ui/pagination-controls";
import { CardFan } from "@/components/ui/card-fan";
import { SECTION_CARDS } from "@/lib/card-art";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Search — CultCodex",
  description: "Search every Cult of Psyche episode transcript by word, guest, topic or exact phrase, then jump straight to the timestamp where it was said.",
  alternates: { canonical: "/search" },
};

interface SearchPageProps {
  searchParams: Promise<{
    q?: string;
    type?: string;       // comma-separated: episodes,people,lore,topics,quotes,transcripts
    contentType?: string; // livestream,original,short,clip
    series?: string;      // series slug
    transcript?: string;  // "yes" or "no"
    from?: string;        // date YYYY-MM-DD
    to?: string;          // date YYYY-MM-DD
    page?: string;        // paginates a single selected entity type
  }>;
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const params = await searchParams;
  const query = params.q ?? "";

  const filters: SearchFilters = {};
  if (params.type) {
    filters.entityTypes = params.type.split(",").filter(Boolean);
  }
  if (params.contentType) {
    filters.contentType = params.contentType;
  }
  if (params.series) {
    filters.seriesSlug = params.series;
  }
  if (params.transcript === "yes") {
    filters.hasTranscript = true;
  } else if (params.transcript === "no") {
    filters.hasTranscript = false;
  }
  if (params.from) {
    filters.dateFrom = params.from;
  }
  if (params.to) {
    filters.dateTo = params.to;
  }
  const selectedTypes = params.type?.split(",").filter(Boolean) ?? [];
  const page = /^\d+$/.test(params.page ?? "") ? Math.max(1, Number(params.page)) : 1;
  if (selectedTypes.length === 1) filters.page = page;

  const results = query ? await globalSearch(query, filters) : null;

  return (
    <>
      <section className="bg-press-yellow text-press-ink">
        <div className="mx-auto max-w-7xl px-5 pb-10 pt-11">
          <h1 className="mb-6 break-words text-[clamp(48px,6.4vw,88px)]">
            {results
              ? `${results.totalCount.toLocaleString("en-US")} ${results.totalCount === 1 ? "result" : "results"} for ${query}`
              : "Search the archive"}
          </h1>
          <SearchInput key={query} defaultValue={query} />
        </div>
      </section>

      <div className="mx-auto flex max-w-7xl flex-wrap items-start gap-x-16 gap-y-10 px-5 pb-24 pt-10">
        <div className="min-w-0 flex-[999] basis-[560px] space-y-14 max-sm:basis-full">
          {/* No query yet — somewhere to start */}
          {!results && (
            <section aria-labelledby="try-heading">
              <h2 id="try-heading" className="text-[44px] leading-none">
                Try one of these
              </h2>
              <ul className="mt-5 grid gap-x-10 border-t-3 border-ink sm:grid-cols-2">
                {SUGGESTED.map((q) => (
                  <li key={q} className="border-b border-line-strong">
                    <Link
                      href={`/search?q=${encodeURIComponent(q)}`}
                      className="flex min-h-14 items-center text-xl font-semibold hover:text-evidence"
                    >
                      {q}
                    </Link>
                  </li>
                ))}
              </ul>
              <p className="mt-6 text-lg">
                Or browse{" "}
                {BROWSE.map((link, i) => (
                  <span key={link.href}>
                    {i > 0 && (i === BROWSE.length - 1 ? " and " : ", ")}
                    <Link href={link.href} className="press-link font-semibold">
                      {link.label}
                    </Link>
                  </span>
                ))}
                .
              </p>
              <CardFan slugs={SECTION_CARDS.search} className="mt-9" />
            </section>
          )}

          {results && results.totalCount === 0 && (
            <section>
              <h2 className="text-[44px] leading-none">Nobody said that, as far as we can find</h2>
              <p className="mt-4 text-lg leading-normal">
                Try fewer words or another spelling.
                {(selectedTypes.length > 0 || params.contentType || params.transcript) && (
                  <>
                    {" "}
                    You can also{" "}
                    <Link href={`/search?q=${encodeURIComponent(query)}`} className="press-link font-semibold">
                      search without filters
                    </Link>
                    .
                  </>
                )}
              </p>
            </section>
          )}

          {results && results.episodes.length > 0 && (
            <ResultSection
              id="episodes"
              title="episodes"
              singular="episode"
              total={results.episodeTotalCount}
              shown={results.episodes.length}
              allHref={selectedTypes.length !== 1 ? buildSearchUrl(query, { ...params, type: "episodes" }) : undefined}
            >
              {results.episodes.map((ep) => (
                <li key={ep.id}>
                  <EpisodeRow episode={ep} title={<HighlightMatch text={ep.title} query={query} />}>
                    {trustedSummary(ep.summaryShort) && (
                      <HighlightMatch text={trustedSummary(ep.summaryShort) ?? ""} query={query} />
                    )}
                  </EpisodeRow>
                </li>
              ))}
            </ResultSection>
          )}
          {results && selectedTypes.length === 1 && selectedTypes[0] === "episodes" && (
            <PaginationControls
              basePath="/search"
              meta={{
                page,
                pageSize: 20,
                totalCount: results.episodeTotalCount,
                totalPages: Math.max(1, Math.ceil(results.episodeTotalCount / 20)),
              }}
            />
          )}

          {results && results.transcripts.length > 0 && (
            <ResultSection
              id="transcripts"
              title="transcript moments"
              singular="transcript moment"
              total={results.transcriptsTotalCount}
              shown={results.transcripts.length}
            >
              {results.transcripts.map((seg) => (
                <li key={seg.id}>
                  <Link
                    href={`/episodes/${seg.episodeSlug}?tab=transcript&t=${seg.startSeconds}`}
                    className="group flex flex-wrap items-baseline gap-x-7 gap-y-1 border-b border-line-strong py-4"
                  >
                    <span className="w-24 text-lg font-bold underline underline-offset-4">
                      {formatSeconds(seg.startSeconds)}
                    </span>
                    <span className="min-w-0 flex-1 basis-60">
                      <span className="line-clamp-3 text-lg leading-normal">
                        {seg.speakerLabel && <strong>{seg.speakerLabel}: </strong>}
                        <HighlightMatch text={seg.text} query={query} />
                      </span>
                      <span className="mt-1 block text-[17px] text-ink-2 group-hover:text-evidence">{seg.episodeTitle}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ResultSection>
          )}

          {results && results.quotes.length > 0 && (
            <ResultSection
              id="quotes"
              title="quotes"
              singular="quote"
              total={results.quotesTotalCount}
              shown={results.quotes.length}
            >
              {results.quotes.map((quote) => (
                <li key={quote.id} className="border-b border-line-strong py-5">
                  <blockquote className="font-gothic text-[30px] font-medium leading-[1.12]">
                    &ldquo;
                    <HighlightMatch text={quote.text} query={query} />
                    &rdquo;
                  </blockquote>
                  <p className="mt-2 text-[17px]">
                    {quote.speakerName ?? "Unknown speaker"}
                    {quote.episodeSlug && quote.episodeTitle && (
                      <>
                        , in{" "}
                        <Link href={`/episodes/${quote.episodeSlug}`} className="press-link font-semibold">
                          {quote.episodeTitle}
                        </Link>
                      </>
                    )}
                  </p>
                  <QuoteShareButton quoteId={quote.id} quoteText={quote.text} />
                </li>
              ))}
            </ResultSection>
          )}

          {results && results.people.length > 0 && (
            <ResultSection
              id="people"
              title="people"
              singular="person"
              total={results.peopleTotalCount}
              shown={results.people.length}
            >
              {results.people.map((person) => (
                <EntityResult
                  key={person.id}
                  href={`/people/${person.slug}`}
                  title={person.displayName}
                  kind={PERSON_TYPE_LABEL[person.personType as PersonType]}
                  summary={person.shortBio}
                  query={query}
                />
              ))}
            </ResultSection>
          )}

          {results && results.lore.length > 0 && (
            <ResultSection
              id="lore"
              title="lore entries"
              singular="lore entry"
              total={results.loreTotalCount}
              shown={results.lore.length}
            >
              {results.lore.map((entry) => (
                <EntityResult
                  key={entry.id}
                  href={`/lore/${entry.slug}`}
                  title={entry.title}
                  kind={entry.canonStatus.replace("_", " ")}
                  summary={entry.summary}
                  query={query}
                />
              ))}
            </ResultSection>
          )}

          {results && results.topics.length > 0 && (
            <ResultSection
              id="topics"
              title="topics"
              singular="topic"
              total={results.topicsTotalCount}
              shown={results.topics.length}
            >
              {results.topics.map((topic) => (
                <EntityResult
                  key={topic.id}
                  href={`/topics/${topic.slug}`}
                  title={topic.title}
                  summary={topic.description}
                  query={query}
                />
              ))}
            </ResultSection>
          )}
        </div>

        <aside className="flex-1 basis-72 space-y-8">
          {query && (
            <>
              <FilterList
                label="Look in"
                options={[
                  { label: "Everything", href: buildSearchUrl(query, { ...params, type: undefined }), on: selectedTypes.length === 0 },
                  ...TYPES.map((t) => ({
                    label: t.charAt(0).toUpperCase() + t.slice(1),
                    href: buildSearchUrl(query, { ...params, type: t }),
                    on: selectedTypes.includes(t),
                  })),
                ]}
              />
              <FilterList
                label="Kind of episode"
                options={["livestream", "original", "short", "clip"].map((ct) => {
                  const on = params.contentType === ct;
                  return {
                    label: ct.charAt(0).toUpperCase() + ct.slice(1),
                    href: buildSearchUrl(query, { ...params, contentType: on ? undefined : ct }),
                    on,
                  };
                })}
              />
              <FilterList
                label="Transcript"
                options={(["yes", "no"] as const).map((val) => {
                  const on = params.transcript === val;
                  return {
                    label: val === "yes" ? "Has a transcript" : "No transcript yet",
                    href: buildSearchUrl(query, { ...params, transcript: on ? undefined : val }),
                    on,
                  };
                })}
              />
            </>
          )}
          <div className="on-dark rounded-[20px] bg-press-ink px-7 py-7 text-white">
            <h2 className="text-[34px] leading-none">Want one answer instead?</h2>
            <p className="mt-3 text-[17px] leading-normal">
              The Oracle reads the archive and replies with cited timestamps.
            </p>
            <Link href="/oracle" className="press-btn mt-5 bg-press-yellow text-press-ink hover:bg-white">
              Ask the Oracle
            </Link>
          </div>
        </aside>
      </div>
    </>
  );
}

const TYPES = ["episodes", "transcripts", "people", "quotes", "lore", "topics"];

const SUGGESTED = ["tarot", "mythology", "quantum", "panel discussion", "astrology", "Lilith", "Cupid and Psyche", "scary tales"];

const BROWSE = [
  { label: "episodes", href: "/episodes" },
  { label: "people", href: "/people" },
  { label: "lore", href: "/lore" },
  { label: "topics", href: "/topics" },
];

function ResultSection({
  id,
  title,
  singular,
  total,
  shown,
  allHref,
  children,
}: {
  id: string;
  title: string;
  singular: string;
  total: number;
  shown: number;
  /** Link to every match, shown when this is only the first few. */
  allHref?: string;
  children: React.ReactNode;
}) {
  return (
    <section aria-labelledby={`${id}-results`}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h2 id={`${id}-results`} className="text-[44px] leading-none">
          {total.toLocaleString("en-US")} {total === 1 ? singular : title}
        </h2>
        {total > shown &&
          (allHref ? (
            <Link href={allHref} className="press-link text-lg font-bold">
              See all
            </Link>
          ) : (
            <p className="text-[17px] text-ink-2">Showing {shown.toLocaleString("en-US")}</p>
          ))}
      </div>
      <ul className="mt-4 border-t-3 border-ink">{children}</ul>
    </section>
  );
}

function EntityResult({
  href,
  title,
  kind,
  summary,
  query,
}: {
  href: string;
  title: string;
  kind?: string;
  summary?: string | null;
  query: string;
}) {
  return (
    <li>
      <Link href={href} className="group block border-b border-line-strong py-4">
        <span className="flex flex-wrap items-baseline justify-between gap-x-6">
          <span className="text-xl font-semibold group-hover:text-evidence">
            <HighlightMatch text={title} query={query} />
          </span>
          {kind && <span className="text-[17px] text-ink-2 first-letter:uppercase">{kind}</span>}
        </span>
        {summary && (
          <span className="mt-1 line-clamp-2 text-[17px] leading-normal text-ink-2">
            <HighlightMatch text={summary} query={query} />
          </span>
        )}
      </Link>
    </li>
  );
}

function FilterList({ label, options }: { label: string; options: { label: string; href: string; on: boolean }[] }) {
  return (
    <nav aria-label={label}>
      <h2 className="font-sans text-lg font-bold">{label}</h2>
      <ul className="mt-1">
        {options.map((o) => (
          <li key={o.label}>
            <Link
              href={o.href}
              aria-current={o.on ? "true" : undefined}
              className="group flex min-h-11 items-center gap-3 text-lg hover:text-evidence aria-[current=true]:font-bold"
            >
              <span
                aria-hidden="true"
                className="flex h-5.5 w-5.5 shrink-0 items-center justify-center rounded-full border-2 border-ink group-aria-[current=true]:border-evidence"
              >
                <span className="h-3 w-3 rounded-full group-aria-[current=true]:bg-evidence" />
              </span>
              {o.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

// ── URL builder ─────────────────────────────────────────────────────

function buildSearchUrl(
  query: string,
  params: Record<string, string | undefined>,
) {
  const sp = new URLSearchParams();
  sp.set("q", query);
  if (params.type) sp.set("type", params.type);
  if (params.contentType) sp.set("contentType", params.contentType);
  if (params.series) sp.set("series", params.series);
  if (params.transcript) sp.set("transcript", params.transcript);
  if (params.from) sp.set("from", params.from);
  if (params.to) sp.set("to", params.to);
  return `/search?${sp.toString()}`;
}

// ── Highlight component ─────────────────────────────────────────────
// Wraps matched substrings in a <mark>

function HighlightMatch({
  text,
  query,
}: {
  text: string;
  query: string;
}) {
  if (!query || query.length === 0) return <>{text}</>;

  // Escape regex specials in the query
  const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const regex = new RegExp(`(${escaped})`, "gi");
  const parts = text.split(regex);

  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <mark
            key={i}
            className="bg-press-yellow px-0.5 text-press-ink"
          >
            {part}
          </mark>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </>
  );
}
