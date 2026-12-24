import Link from "next/link";
import { getCounts, fmt, fmtEpisodeCount } from "@/lib/queries/stats";
import { episodesListCanonical, socialMetadata } from "@/lib/seo";
import { prisma } from "@/lib/db";
import { getEpisodeCards, getEpisodeCount, parseContentTypeFilter } from "@/lib/queries/episodes";
import { getEpisodeAggregates } from "@/lib/queries/stats";
import { getEpisodesInMonth } from "@/lib/queries/redesign";
import { getEraById } from "@/lib/eras";
import { DEFAULT_PAGE_SIZE, parsePage, paginationArgs } from "@/lib/pagination";
import { DateCell } from "@/components/redesign/date-cell";
import { Pager } from "@/components/redesign/pager";
import { CardRow } from "@/components/redesign/card-row";
import { SECTION_CARDS } from "@/lib/card-art";

export const revalidate = 3600;

export async function generateMetadata({ searchParams }: EpisodesPageProps) {
  const params = await searchParams;
  // FilteredList clamps an unfiltered page to the last one; count only when a page is asked for.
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

interface EpisodesPageProps {
  searchParams: Promise<{
    month?: string;
    day?: string;
    sort?: string;
    page?: string;
    filter?: string;
    view?: string;
    era?: string;
    person?: string;
    topic?: string;
    transcript?: string;
  }>;
}

const WEEK = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const longDate = (d: Date) =>
  new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" }).format(d);
const monthName = (year: number, month: number) =>
  new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(Date.UTC(year, month, 1)));
const monthKey = (year: number, month: number) => `${year}-${String(month + 1).padStart(2, "0")}`;

function parseMonth(raw: string | undefined): { year: number; month: number } | null {
  const m = /^(\d{4})-(\d{2})$/.exec(raw ?? "");
  if (!m) return null;
  const year = Number(m[1]);
  const month = Number(m[2]) - 1;
  return month >= 0 && month <= 11 && year >= 2000 && year <= 2100 ? { year, month } : null;
}

function resolveSort(sort?: string): { orderBy: "airDate" | "title"; order: "asc" | "desc" } {
  if (sort === "oldest") return { orderBy: "airDate", order: "asc" };
  if (sort === "az") return { orderBy: "title", order: "asc" };
  return { orderBy: "airDate", order: "desc" };
}

export default async function EpisodesPage({ searchParams }: EpisodesPageProps) {
  const params = await searchParams;
  const transcribedOnly = params.transcript === "yes";
  const aggregates = await getEpisodeAggregates();
  // Zero means the archive couldn't be read; never present that as its size.
  const archiveUnavailable = aggregates.total === 0;

  // Links from people, topics and eras still arrive with ?person=, ?topic=,
  // ?era=, ?filter= or ?sort=. Those keep the paginated list; everything else
  // gets the canvas's calendar.
  const listMode = Boolean(params.person || params.topic || params.era || params.filter || params.sort || params.page);

  return (
    <div className="cx">
      <div className="cx-wrap" style={{ paddingTop: 48, paddingBottom: 96, display: "flex", flexDirection: "column", gap: 44 }}>
        <div className="cx-head-cards">
          <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
            <h1 className="cx-display cx-h1">
              {archiveUnavailable ? "Episodes" : `${fmt(aggregates.total)} episodes`}
            </h1>
            <p className="cx-lede" style={{ maxWidth: "60ch" }}>
              {archiveUnavailable
                ? "The archive can\u2019t be read right now. Try again in a minute."
                : aggregates.earliestDate && aggregates.latestDate
                  ? `${longDate(aggregates.earliestDate)} to ${longDate(aggregates.latestDate)}. Pick a night, or read down the list.`
                  : "Pick a night, or read down the list."}
            </p>
          </div>
          <CardRow slugs={SECTION_CARDS.transmissions} eager />
        </div>
        {listMode ? (
          <FilteredList params={params} transcribedOnly={transcribedOnly} />
        ) : (
          <MonthView params={params} transcribedOnly={transcribedOnly} latest={aggregates.latestDate} earliest={aggregates.earliestDate} />
        )}
      </div>
    </div>
  );
}

async function MonthView({
  params,
  transcribedOnly,
  latest,
  earliest,
}: {
  params: Awaited<EpisodesPageProps["searchParams"]>;
  transcribedOnly: boolean;
  latest: Date | null;
  earliest: Date | null;
}) {
  const fallback = latest ?? new Date();
  const picked = parseMonth(params.month) ?? { year: fallback.getUTCFullYear(), month: fallback.getUTCMonth() };
  const { year, month } = picked;
  const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const dayParam = Number(params.day);
  const day = Number.isInteger(dayParam) && dayParam >= 1 && dayParam <= daysInMonth ? dayParam : 0;

  const episodes = await getEpisodesInMonth(year, month).catch(() => []);
  const perDay = new Map<number, number>();
  for (const e of episodes) perDay.set(e.day, (perDay.get(e.day) ?? 0) + 1);
  const rows = episodes.filter((e) => (!day || e.day === day) && (!transcribedOnly || e.hasTranscript));

  const prev = month === 0 ? { year: year - 1, month: 11 } : { year, month: month - 1 };
  const next = month === 11 ? { year: year + 1, month: 0 } : { year, month: month + 1 };
  const hasPrev = !earliest || Date.UTC(prev.year, prev.month + 1, 1) > earliest.getTime();
  const hasNext = !!latest && Date.UTC(next.year, next.month, 1) <= latest.getTime();

  const q = (over: Record<string, string | undefined>) => {
    const sp = new URLSearchParams();
    const merged = { month: monthKey(year, month), day: day ? String(day) : undefined, transcript: transcribedOnly ? "yes" : undefined, ...over };
    for (const [k, v] of Object.entries(merged)) if (v) sp.set(k, v);
    const s = sp.toString();
    return s ? `/episodes?${s}` : "/episodes";
  };

  const firstWeekday = new Date(Date.UTC(year, month, 1)).getUTCDay();
  const name = monthName(year, month);
  const monthOnly = name.split(" ")[0];
  const heading = day ? `${monthOnly} ${day}` : `All of ${monthOnly}`;

  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "44px 64px", alignItems: "flex-start" }}>
      <section
        aria-labelledby="cal-heading"
        className="cx-panel cx-on-dark"
        style={{ flex: "1 1 340px", minWidth: 0, background: "#2545c4", color: "#ffffff", padding: "clamp(16px, 2.4vw, 32px)", display: "flex", flexDirection: "column", gap: 18 }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 16, flexWrap: "wrap" }}>
          <h2 id="cal-heading" className="cx-display" style={{ fontSize: 40 }}>{name}</h2>
          <nav aria-label="Months" style={{ display: "flex", gap: 16, fontSize: 17, fontWeight: 600 }}>
            {hasPrev ? <Link href={q({ month: monthKey(prev.year, prev.month), day: undefined })} style={{ textUnderlineOffset: 4 }}>Earlier</Link> : null}
            {hasNext ? <Link href={q({ month: monthKey(next.year, next.month), day: undefined })} style={{ textUnderlineOffset: 4 }}>Later</Link> : null}
          </nav>
        </div>
        <div className="cx-cal">
          {WEEK.map((w) => (
            <span key={w} style={{ fontSize: 16, fontWeight: 600 }} aria-hidden="true">{w}</span>
          ))}
          {Array.from({ length: firstWeekday }).map((_, i) => (
            <span key={`pad-${i}`} className="cx-cal-pad" aria-hidden="true" />
          ))}
          {Array.from({ length: daysInMonth }).map((_, i) => {
            const n = i + 1;
            const c = perDay.get(n) ?? 0;
            const on = n === day;
            const label = `${monthOnly} ${n}, ${c === 0 ? "no streams" : c === 1 ? "1 stream" : `${c} streams`}`;
            const dots = (
              <span className="cx-cal-dots" aria-hidden="true">
                {Array.from({ length: Math.min(c, 4) }).map((_, k) => <span key={k} className="cx-cal-dot" />)}
              </span>
            );
            if (c === 0) {
              return (
                <span key={n} className="cx-cal-day cx-cal-day-empty" aria-label={label} role="img">
                  <span aria-hidden="true">{n}</span>
                  {dots}
                </span>
              );
            }
            return (
              <Link
                key={n}
                href={q({ day: on ? undefined : String(n) })}
                aria-label={label}
                aria-current={on ? "date" : undefined}
                className={`cx-cal-day ${on ? "cx-cal-day-on" : "cx-cal-day-has"}`}
              >
                <span aria-hidden="true">{n}</span>
                {dots}
              </Link>
            );
          })}
        </div>
        <p style={{ margin: 0, fontSize: 17, lineHeight: 1.5 }}>One dot is one stream that night.</p>
      </section>

      <section aria-labelledby="list-heading" style={{ flex: "2 1 520px", minWidth: 0, display: "flex", flexDirection: "column", gap: 14 }}>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "4px 24px" }}>
          <h2 id="list-heading" className="cx-display cx-h2-44">{heading}</h2>
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "0 24px" }}>
            {day ? <Link href={q({ day: undefined })} className="cx-link-btn" style={{ textDecorationLine: "underline", textDecorationThickness: 1, textUnderlineOffset: 4 }}>Show every night</Link> : null}
            <Link href={q({ transcript: transcribedOnly ? undefined : "yes" })} className="cx-check" style={{ textDecoration: "none", fontWeight: 600 }}>
              <span aria-hidden="true" style={{ width: 22, height: 22, flex: "0 0 22px", border: "2px solid #14143a", borderRadius: 4, boxSizing: "border-box", background: transcribedOnly ? "#2545c4" : "#ffffff", display: "inline-flex", alignItems: "center", justifyContent: "center", color: "#ffffff", fontSize: 15, lineHeight: 1 }}>
                {transcribedOnly ? "\u2713" : ""}
              </span>
              Transcribed only
              <span className="sr-only">{transcribedOnly ? " (on, select to show all)" : " (off)"}</span>
            </Link>
          </div>
        </div>
        <div className="cx-rows">
          {rows.map((r) => (
            <Link key={r.slug} href={`/episodes/${r.slug}`} className="cx-row cx-row-sm">
              <DateCell date={r.airDate} />
              <span className="cx-row-title">{r.title}</span>
              <span className="cx-row-meta">{r.hasTranscript ? "Full transcript" : "Transcript pending"}</span>
            </Link>
          ))}
          {rows.length === 0 && (
            <p style={{ margin: 0, padding: "22px 0", fontSize: 18, lineHeight: 1.5 }}>
              {episodes.length === 0 ? `No streams are archived for ${name}.` : "Nothing to show for this night with these settings."}
            </p>
          )}
        </div>
      </section>
    </div>
  );
}

async function FilteredList({
  params,
  transcribedOnly,
}: {
  params: Awaited<EpisodesPageProps["searchParams"]>;
  transcribedOnly: boolean;
}) {
  const { orderBy, order } = resolveSort(params.sort);
  const eraId = params.era && getEraById(params.era) ? params.era : undefined;
  const era = eraId ? getEraById(eraId) : null;
  const personSlug = params.person?.trim() || undefined;
  const topicSlug = params.topic?.trim() || undefined;
  const contentType = parseContentTypeFilter(params.filter);

  const [totalCount, person, topic] = await Promise.all([
    getEpisodeCount(undefined, eraId, personSlug, topicSlug, contentType, transcribedOnly),
    personSlug ? prisma.person.findUnique({ where: { slug: personSlug }, select: { displayName: true } }).catch(() => null) : null,
    topicSlug ? prisma.topic.findUnique({ where: { slug: topicSlug }, select: { title: true } }).catch(() => null) : null,
  ]);
  const totalPages = Math.max(1, Math.ceil(totalCount / DEFAULT_PAGE_SIZE));
  const page = parsePage(params.page, totalPages);
  const { skip, take } = paginationArgs(page);
  const cards = await getEpisodeCards({ take, skip, orderBy, order, eraId, personSlug, topicSlug, contentType, hasTranscript: transcribedOnly });

  const what = [
    person ? `with ${person.displayName}` : personSlug ? "with this person" : null,
    topic ? `about ${topic.title}` : topicSlug ? "on this topic" : null,
    era ? `from ${era.label}` : null,
    contentType ? `(${contentType}s)` : null,
  ].filter(Boolean).join(" ");

  const href = (over: Record<string, string | undefined>) => {
    const sp = new URLSearchParams();
    for (const [k, v] of Object.entries({ ...params, ...over })) if (typeof v === "string" && v) sp.set(k, v);
    const s = sp.toString();
    return s ? `/episodes?${s}` : "/episodes";
  };

  return (
    <section aria-labelledby="list-heading" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "4px 24px" }}>
        <h2 id="list-heading" className="cx-display cx-h2-44">
          {totalCount === 0 ? "No episodes" : `${fmt(totalCount)} ${totalCount === 1 ? "episode" : "episodes"}`} {what}
        </h2>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "0 24px", fontSize: 18 }}>
          <span role="group" aria-label="Sort" style={{ display: "flex", gap: 20 }}>
            {[["newest", "Newest"], ["oldest", "Oldest"], ["az", "A to Z"]].map(([v, label]) => {
              const on = (params.sort ?? "newest") === v;
              return (
                <Link key={v} href={href({ sort: v, page: undefined })} aria-current={on ? "true" : undefined} className="cx-link-btn">
                  {label}
                </Link>
              );
            })}
          </span>
          <Link href={href({ transcript: transcribedOnly ? undefined : "yes", page: undefined })} style={{ fontWeight: 600, textUnderlineOffset: 4 }}>
            {transcribedOnly ? "Include untranscribed" : "Transcribed only"}
          </Link>
          <Link href="/episodes" style={{ fontWeight: 600, textUnderlineOffset: 4 }}>Back to the calendar</Link>
        </div>
      </div>
      <div className="cx-rows">
        {cards.map((c) => (
          <Link key={c.id} href={`/episodes/${c.slug}`} className="cx-row cx-row-sm">
            <DateCell date={c.airDate} />
            <span className="cx-row-title">{c.title}</span>
            <span className="cx-row-meta">{c.segmentCount > 0 ? "Full transcript" : "Transcript pending"}</span>
          </Link>
        ))}
        {cards.length === 0 && <p style={{ margin: 0, padding: "22px 0", fontSize: 18 }}>No episodes match these filters.</p>}
      </div>
      <Pager page={page} totalPages={totalPages} href={(p) => href({ page: p > 1 ? String(p) : undefined })} />
    </section>
  );
}
