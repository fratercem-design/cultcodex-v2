import { trustedSummary } from "@/lib/format/speculative-summary";
export const dynamic = "force-dynamic";

import Link from "next/link";
import type { Metadata } from "next";
import { globalSearch } from "@/lib/queries/search";
import type { GlobalSearchResults, SearchFilters } from "@/lib/queries/search";
import { fmt } from "@/lib/queries/stats";
import { formatSeconds } from "@/lib/format/duration";
import { cleanTitle } from "@/lib/format/clean-title";
import { SearchBox } from "@/components/redesign/search-box";
import { Highlight } from "@/components/redesign/highlight";
import { DateCell } from "@/components/redesign/date-cell";
import { Pager } from "@/components/redesign/pager";
import { CardRow } from "@/components/redesign/card-row";
import { SECTION_CARDS } from "@/lib/card-art";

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

type Place = "episodes" | "transcripts" | "people" | "quotes" | "lore" | "topics";
const PLACE_ORDER: Place[] = ["episodes", "transcripts", "people", "quotes", "lore", "topics"];

// "Look in" from the canvas, plus Topics, which search has always returned.
const PLACES: { value: Place | ""; label: string }[] = [
  { value: "", label: "Everything" },
  { value: "episodes", label: "Episodes" },
  { value: "transcripts", label: "Transcripts" },
  { value: "people", label: "People" },
  { value: "quotes", label: "Quotes" },
  { value: "lore", label: "Lore" },
  { value: "topics", label: "Topics" },
];

const TRY = ["tarot", "mythology", "astrology", "Lilith", "Cupid and Psyche", "scary tales"];
const PAGE_SIZE = 20;
const EVERYTHING_PREVIEW = 5;

function countFor(results: GlobalSearchResults, place: Place): number {
  switch (place) {
    case "episodes": return results.episodeTotalCount;
    case "transcripts": return results.transcriptsTotalCount;
    case "people": return results.peopleTotalCount;
    case "quotes": return results.quotesTotalCount;
    case "lore": return results.loreTotalCount;
    case "topics": return results.topicsTotalCount;
  }
}

function noun(place: Place, n: number): string {
  const one = n === 1;
  switch (place) {
    case "episodes": return one ? "episode" : "episodes";
    case "transcripts": return one ? "transcript moment" : "transcript moments";
    case "people": return one ? "person" : "people";
    case "quotes": return one ? "quote" : "quotes";
    case "lore": return one ? "lore entry" : "lore entries";
    case "topics": return one ? "topic" : "topics";
  }
}

function isPlace(v: string): v is Place {
  return (PLACE_ORDER as string[]).includes(v);
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const params = await searchParams;
  const query = (params.q ?? "").trim();

  const filters: SearchFilters = {};
  if (params.type) filters.entityTypes = params.type.split(",").filter(Boolean);
  if (params.contentType) filters.contentType = params.contentType;
  if (params.series) filters.seriesSlug = params.series;
  if (params.transcript === "yes") filters.hasTranscript = true;
  else if (params.transcript === "no") filters.hasTranscript = false;
  if (params.from) filters.dateFrom = params.from;
  if (params.to) filters.dateTo = params.to;
  const selectedTypes = params.type?.split(",").filter(Boolean) ?? [];
  const page = /^\d+$/.test(params.page ?? "") ? Math.max(1, Number(params.page)) : 1;
  if (selectedTypes.length === 1) filters.page = page;
  const place: Place | "" = selectedTypes.length === 1 && isPlace(selectedTypes[0]) ? selectedTypes[0] : "";

  const results = query ? await globalSearch(query, filters) : null;
  const total = results ? (place ? countFor(results, place) : results.totalCount) : 0;

  const href = (next: { type?: string; page?: number }) => {
    const sp = new URLSearchParams();
    sp.set("q", query);
    if (next.type) sp.set("type", next.type);
    for (const k of ["contentType", "series", "transcript", "from", "to"] as const) {
      const v = params[k];
      if (v) sp.set(k, v);
    }
    if (next.page && next.page > 1) sp.set("page", String(next.page));
    return `/search?${sp.toString()}`;
  };

  const heading = !query
    ? "Search the archive"
    : place
      ? `${fmt(total)} ${noun(place, total)} for ${query}`
      : `${fmt(total)} ${total === 1 ? "result" : "results"} for ${query}`;

  return (
    <div className="cx">
      <section className="cx-band-yellow">
        <div className="cx-wrap" style={{ paddingTop: 44, paddingBottom: 40, display: "flex", flexDirection: "column", gap: 22 }}>
          <h1 className="cx-display cx-h1-md" style={{ overflowWrap: "anywhere" }}>{heading}</h1>
          <SearchBox defaultValue={query} hidden={{ type: place || undefined }} />
        </div>
      </section>

      <div className="cx-wrap" style={{ paddingTop: 40, paddingBottom: 96, display: "flex", flexWrap: "wrap", gap: "40px 64px", alignItems: "flex-start" }}>
        <div style={{ flex: "999 1 560px", minWidth: 0, display: "flex", flexDirection: "column", gap: 56 }}>
          {!query || !results ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
              <p className="cx-lede">
                Search what anyone said on the show: a word, a guest, a symbol or an exact phrase. Transcript
                results open at the moment it was said.
              </p>
              <p style={{ margin: 0, display: "flex", flexWrap: "wrap", alignItems: "center", gap: "0 20px", fontSize: 18 }}>
                <span>Try</span>
                {TRY.map((t) => (
                  <Link key={t} href={`/search?q=${encodeURIComponent(t)}`} style={{ fontWeight: 600, minHeight: 44, display: "inline-flex", alignItems: "center", textUnderlineOffset: 4 }}>
                    {t}
                  </Link>
                ))}
              </p>
              <div style={{ paddingTop: 22 }}><CardRow slugs={SECTION_CARDS.search} /></div>
            </div>
          ) : total === 0 ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <h2 className="cx-display cx-h2-44">Nothing matches {query}{place ? ` in ${noun(place, 2)}` : ""}</h2>
              <p className="cx-lede">
                Check the spelling or try a shorter phrase.{" "}
                {place ? <Link href={href({})}>Look in everything</Link> : <>The <Link href="/oracle">Oracle</Link> reads for meaning rather than exact words.</>}
              </p>
            </div>
          ) : place ? (
            <ResultSection
              results={results}
              place={place}
              query={query}
              limit={PAGE_SIZE}
              pager={<Pager page={page} totalPages={Math.max(1, Math.ceil(total / PAGE_SIZE))} href={(p) => href({ type: place, page: p })} />}
            />
          ) : (
            PLACE_ORDER.filter((p) => countFor(results, p) > 0).map((p) => {
              const n = countFor(results, p);
              return (
                <ResultSection
                  key={p}
                  results={results}
                  place={p}
                  query={query}
                  limit={EVERYTHING_PREVIEW}
                  more={n > EVERYTHING_PREVIEW ? { href: href({ type: p }), label: `See all ${fmt(n)} ${noun(p, n)}` } : undefined}
                />
              );
            })
          )}
        </div>

        <aside style={{ flex: "1 1 280px", display: "flex", flexDirection: "column", gap: 28 }}>
          {query && (
            <nav aria-labelledby="look-in" style={{ display: "flex", flexDirection: "column" }}>
              <p id="look-in" style={{ margin: "0 0 6px", fontSize: 18, fontWeight: 700 }}>Look in</p>
              {PLACES.map((p) => {
                const on = p.value === place;
                const n = results && p.value ? countFor(results, p.value) : null;
                return (
                  <Link
                    key={p.label}
                    href={href({ type: p.value || undefined })}
                    aria-current={on ? "true" : undefined}
                    className="cx-check"
                    style={{ textDecoration: "none", fontWeight: on ? 700 : 400 }}
                  >
                    <span
                      aria-hidden="true"
                      style={{ width: 22, height: 22, flex: "0 0 22px", borderRadius: "50%", border: "2px solid #14143a", boxSizing: "border-box", display: "inline-flex", alignItems: "center", justifyContent: "center", background: "#ffffff" }}
                    >
                      {on ? <span style={{ width: 10, height: 10, borderRadius: "50%", background: "#2545c4" }} /> : null}
                    </span>
                    <span>{p.label}</span>
                    {n !== null && !place ? <span className="cx-muted" style={{ fontSize: 16 }}>{fmt(n)}</span> : null}
                  </Link>
                );
              })}
            </nav>
          )}
          <div className="cx-panel cx-on-dark" style={{ background: "#14143a", color: "#ffffff", padding: "28px 26px", display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 14 }}>
            <p className="cx-display" style={{ fontWeight: 600, fontSize: 34, lineHeight: 1 }}>Want one answer instead?</p>
            <p style={{ margin: 0, fontSize: 17, lineHeight: 1.5 }}>The Oracle reads the archive and replies with cited timestamps.</p>
            <Link href="/oracle" className="cx-btn cx-btn-yellow" style={{ minHeight: 48, padding: "0 22px" }}>Ask the Oracle</Link>
          </div>
          <p className="cx-small" style={{ margin: 0 }}>
            Looking for a meaning rather than a word? <Link href="/search/deep">Try deep search</Link>.
          </p>
        </aside>
      </div>
    </div>
  );
}

function ResultSection({
  results,
  place,
  query,
  limit,
  more,
  pager,
}: {
  results: GlobalSearchResults;
  place: Place;
  query: string;
  limit: number;
  more?: { href: string; label: string };
  pager?: React.ReactNode;
}) {
  const n = countFor(results, place);
  return (
    <section aria-labelledby={`r-${place}`} style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <h2 id={`r-${place}`} className="cx-display cx-h2-44">
        {fmt(n)} {noun(place, n)}
      </h2>
      <div className="cx-rows">
        {place === "episodes" &&
          results.episodes.slice(0, limit).map((e) => {
            const summary = trustedSummary(e.summaryShort);
            return (
              <Link key={e.id} href={`/episodes/${e.slug}`} className="cx-result">
                <DateCell date={e.airDate} />
                <span className="cx-result-body">
                  <span className="cx-result-title"><Highlight text={cleanTitle(e.title)} query={query} /></span>
                  {summary ? <span className="cx-result-sum"><Highlight text={summary} query={query} /></span> : null}
                </span>
              </Link>
            );
          })}
        {place === "transcripts" &&
          results.transcripts.slice(0, limit).map((t) => (
            <Link key={t.id} href={`/episodes/${t.episodeSlug}?t=${t.startSeconds}`} className="cx-result">
              <span className="cx-row-date" style={{ fontSize: 30 }}>{formatSeconds(t.startSeconds)}</span>
              <span className="cx-result-body">
                <span className="cx-result-sum" style={{ color: "#14143a" }}>
                  {t.speakerLabel ? <strong>{t.speakerLabel}: </strong> : null}
                  <Highlight text={t.text} query={query} />
                </span>
                <span className="cx-small cx-muted">{cleanTitle(t.episodeTitle)}</span>
              </span>
            </Link>
          ))}
        {place === "people" &&
          results.people.slice(0, limit).map((p) => (
            <Link key={p.id} href={`/people/${p.slug}`} className="cx-result">
              <span className="cx-result-body">
                <span className="cx-result-title"><Highlight text={p.displayName} query={query} /></span>
                {p.shortBio ? <span className="cx-result-sum">{p.shortBio}</span> : null}
              </span>
            </Link>
          ))}
        {place === "quotes" &&
          results.quotes.slice(0, limit).map((q) => {
            const inner = (
              <span className="cx-result-body">
                <span className="cx-result-title" style={{ fontWeight: 500 }}>&ldquo;<Highlight text={q.text} query={query} />&rdquo;</span>
                <span className="cx-small cx-muted">
                  {[q.speakerName, q.episodeTitle ? cleanTitle(q.episodeTitle) : null].filter(Boolean).join(", ")}
                </span>
              </span>
            );
            return q.episodeSlug ? (
              <Link key={q.id} href={`/episodes/${q.episodeSlug}`} className="cx-result">{inner}</Link>
            ) : (
              <div key={q.id} className="cx-result">{inner}</div>
            );
          })}
        {place === "lore" &&
          results.lore.slice(0, limit).map((l) => (
            <Link key={l.id} href={`/lore/${l.slug}`} className="cx-result">
              <span className="cx-result-body">
                <span className="cx-result-title"><Highlight text={l.title} query={query} /></span>
                {l.summary ? <span className="cx-result-sum">{l.summary}</span> : null}
              </span>
            </Link>
          ))}
        {place === "topics" &&
          results.topics.slice(0, limit).map((t) => (
            <Link key={t.id} href={`/topics/${t.slug}`} className="cx-result">
              <span className="cx-result-body">
                <span className="cx-result-title"><Highlight text={t.title} query={query} /></span>
                {t.description ? <span className="cx-result-sum">{t.description}</span> : null}
              </span>
            </Link>
          ))}
      </div>
      {more ? (
        <Link href={more.href} style={{ fontWeight: 700, fontSize: 18, textUnderlineOffset: 4, alignSelf: "flex-start", minHeight: 44, display: "inline-flex", alignItems: "center" }}>
          {more.label}
        </Link>
      ) : null}
      {pager}
    </section>
  );
}
