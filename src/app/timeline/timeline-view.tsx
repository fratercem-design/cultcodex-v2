import { prisma } from "@/lib/db";
import { PageHero } from "@/components/ui/page-hero";
import { SECTION_CARDS } from "@/lib/card-art";
import { cleanTitle } from "@/lib/format/text";
import { formatDate } from "@/lib/format/date";
import Link from "next/link";

interface TimelineEpisode {
  id: string;
  slug: string;
  title: string;
  episodeNumber: number | null;
  airDate: Date | null;
  summaryShort: string | null;
  contentType: string;
  _count: { segments: number; guests: number; quotes: number };
}

/** Year → Month → Day → episodes (all newest-first) */
function groupByYear(episodes: TimelineEpisode[]) {
  const groups = new Map<number, Map<number, Map<number, TimelineEpisode[]>>>();

  for (const ep of episodes) {
    if (!ep.airDate) continue;
    const d = new Date(ep.airDate);
    const year = d.getFullYear();
    const month = d.getMonth();
    const day = d.getDate();

    if (!groups.has(year)) groups.set(year, new Map());
    const yearMap = groups.get(year)!;
    if (!yearMap.has(month)) yearMap.set(month, new Map());
    const monthMap = yearMap.get(month)!;
    if (!monthMap.has(day)) monthMap.set(day, []);
    monthMap.get(day)!.push(ep);
  }

  return groups;
}

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];


/**
 * Loads the archived years plus one year of episodes.
 *
 * Split out so /timeline and /timeline/[year] render identically. The year is
 * a route SEGMENT rather than a query string on purpose: a `searchParams` page
 * is dynamic, and making this page render on demand would have traded a large
 * document for an uncacheable one - the same mistake the homepage was making.
 * As segments, every year prerenders.
 */
export async function loadTimeline(requestedYear?: number) {
  const [yearRows, undated] = await Promise.all([
    prisma.episode
      .findMany({ where: { airDate: { not: null } }, select: { airDate: true }, orderBy: { airDate: "desc" } })
      .catch(() => []),
    prisma.episode.count({ where: { airDate: null } }).catch(() => 0),
  ]);

  const years = [
    ...new Set(
      yearRows
        .map((r) => r.airDate?.getUTCFullYear())
        .filter((y): y is number => typeof y === "number")
    ),
  ].sort((a, b) => b - a);

  const activeYear = requestedYear && years.includes(requestedYear) ? requestedYear : years[0];

  // `summaryShort` and `contentType` used to be selected here and were never
  // rendered.
  const episodes = activeYear
    ? await prisma.episode
        .findMany({
          where: {
            airDate: {
              gte: new Date(Date.UTC(activeYear, 0, 1)),
              lt: new Date(Date.UTC(activeYear + 1, 0, 1)),
            },
          },
          select: {
            id: true,
            slug: true,
            title: true,
            episodeNumber: true,
            airDate: true,
            _count: { select: { segments: true, guests: true, quotes: true } },
          },
          orderBy: { airDate: "desc" },
        })
        .catch(() => [])
    : [];

  return { years, activeYear, episodes: episodes as TimelineEpisode[], undated };
}

export async function TimelineView({ requestedYear }: { requestedYear?: number }) {
  const { years, activeYear, episodes, undated } = await loadTimeline(requestedYear);
  const yearGroups = groupByYear(episodes);
  const renderedYears = [...yearGroups.keys()].sort((a, b) => b - a);

  return (
    <>
      <PageHero cards={SECTION_CARDS.transmissions} tone="archive"
        title="Timeline"
        subtitle={`${episodes.length} episodes in ${activeYear} · ${years.length} years archived`}
    />
      <div className="mx-auto max-w-7xl px-5 py-8">
        {/* Interactive explorer link */}
        <div className="mb-6">
          <Link
            href="/timeline/explore"
            className="press-btn press-btn-sm border-2 border-ink text-ink hover:bg-press-pale gap-2"
          >
            Open the interactive timeline
          </Link>
        </div>

        {/* Year navigation */}
        <nav className="mb-8 flex flex-wrap gap-2">
          {years.map((year) => {
            const isActive = year === activeYear;
            return (
              <Link
                key={year}
                href={year === years[0] ? "/timeline" : `/timeline/${year}`}
                aria-current={isActive ? "page" : undefined}
                className={
                  isActive
                    ? "press-btn press-btn-sm bg-press-ink text-white"
                    : "press-btn press-btn-sm border-2 border-ink hover:bg-press-pale"
                }
              >
                {year}
              </Link>
            );
          })}
        </nav>

        {/* Timeline */}
        <div>
          {renderedYears.map((year) => {
            const monthMap = yearGroups.get(year)!;
            const months = [...monthMap.keys()].sort((a, b) => b - a);
            const yearTotal = months.reduce((sum, m) => {
              const dayMap = monthMap.get(m)!;
              return sum + [...dayMap.values()].reduce((s, d) => s + d.length, 0);
            }, 0);

            return (
              <section key={year} id={`year-${year}`} className="mb-10 scroll-mt-20">
                {/* Year marker */}
                <div className="mb-4 flex items-baseline gap-4">
                  <h2 className="text-[52px]">{year}</h2>
                  <span className="font-mono text-xs text-text-muted">
                    {yearTotal} episode{yearTotal !== 1 ? "s" : ""}
                  </span>
                </div>

                {months.map((month) => {
                  const dayMap = monthMap.get(month)!;
                  const days = [...dayMap.keys()].sort((a, b) => b - a);
                  const monthTotal = days.reduce((sum, d) => sum + dayMap.get(d)!.length, 0);

                  return (
                    <div key={month} className="mb-10">
                      <h3 className="border-t-3 border-ink pb-2 pt-3 text-2xl font-bold">
                        {MONTH_NAMES[month]}
                        <span className="ml-2 font-mono text-[12px] font-normal text-text-muted">
                          {monthTotal}
                        </span>
                      </h3>

                      <ul>
                        {days.flatMap((day) => dayMap.get(day)!).map((ep) => (
                          <li key={ep.id}>
                            <Link
                              href={`/episodes/${ep.slug}`}
                              className="group flex min-h-12 flex-wrap items-baseline gap-x-5 gap-y-1 border-b border-line-strong py-3 text-[17px]"
                            >
                              <span className="w-28 shrink-0 text-ink-2">{formatDate(ep.airDate)}</span>
                              <span className="min-w-0 flex-1 basis-64 text-lg font-semibold group-hover:text-evidence">
                                {cleanTitle(ep.title)}
                              </span>
                              <span className="text-ink-2">
                                {[
                                  ep.episodeNumber && `Episode ${ep.episodeNumber}`,
                                  ep._count.segments > 0 && "transcript",
                                  ep._count.quotes > 0 && `${ep._count.quotes} quotes`,
                                  ep._count.guests > 0 && `${ep._count.guests} guests`,
                                ]
                                  .filter(Boolean)
                                  .join(", ")}
                              </span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
              </section>
            );
          })}

          {undated > 0 && (
            <p className="pl-10 font-mono text-xs text-text-muted">
              + {undated} undated episode{undated !== 1 ? "s" : ""} not shown
            </p>
          )}
        </div>
      </div>
    </>
  );
}
