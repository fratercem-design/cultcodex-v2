/**
 * Queries added for the 2026-12 redesign. Each one selects only the fields its
 * page renders; existing queries are reused wherever they already fit.
 */
import { prisma } from "@/lib/db";
import { cleanTitle } from "@/lib/format/clean-title";

export interface RecentEpisodeRow {
  slug: string;
  title: string;
  airDate: Date | null;
  duration: string | null;
}

/** Newest episodes that have a transcript (the home page's "Latest episodes"). */
export async function getLatestTranscribedEpisodes(take = 4): Promise<RecentEpisodeRow[]> {
  const rows = await prisma.episode.findMany({
    where: { status: "published", segments: { some: {} } },
    orderBy: [{ airDate: { sort: "desc", nulls: "last" } }, { episodeNumber: "desc" }],
    select: { slug: true, title: true, airDate: true, duration: true },
    take,
  });
  return rows.map((r) => ({ ...r, title: cleanTitle(r.title) }));
}

/** Published episodes added to the archive in the last `days` days. */
export async function countEpisodesAddedSince(days: number, now: Date = new Date()): Promise<number> {
  const since = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
  return prisma.episode.count({ where: { status: "published", createdAt: { gte: since } } });
}

export interface MonthEpisodeRow {
  slug: string;
  title: string;
  airDate: Date;
  /** UTC day of the month the episode aired on. */
  day: number;
  hasTranscript: boolean;
}

/**
 * Every episode that aired in one calendar month (UTC), newest first. A month
 * holds a few dozen streams, so the per-row segment count is cheap: it reads
 * the TranscriptSegment(episodeId) index.
 */
export async function getEpisodesInMonth(year: number, month: number): Promise<MonthEpisodeRow[]> {
  const start = new Date(Date.UTC(year, month, 1));
  const end = new Date(Date.UTC(year, month + 1, 1));
  const rows = await prisma.episode.findMany({
    where: { airDate: { gte: start, lt: end } },
    orderBy: [{ airDate: "desc" }, { episodeNumber: "desc" }],
    select: { slug: true, title: true, airDate: true, _count: { select: { segments: true } } },
  });
  return rows.map((r) => ({
    slug: r.slug,
    title: cleanTitle(r.title),
    airDate: r.airDate!,
    day: r.airDate!.getUTCDate(),
    hasTranscript: r._count.segments > 0,
  }));
}

export interface NeighborEpisode {
  slug: string;
  title: string;
  episodeNumber: number | null;
}

/** The episodes that aired just before and just after this one. */
export async function getAdjacentEpisodes(
  episode: { id: string; airDate: Date | null },
): Promise<{ earlier: NeighborEpisode | null; later: NeighborEpisode | null }> {
  if (!episode.airDate) return { earlier: null, later: null };
  const select = { slug: true, title: true, episodeNumber: true } as const;
  const [earlier, later] = await Promise.all([
    prisma.episode.findFirst({
      where: { status: "published", airDate: { lt: episode.airDate }, id: { not: episode.id } },
      orderBy: [{ airDate: "desc" }, { episodeNumber: "desc" }],
      select,
    }),
    prisma.episode.findFirst({
      where: { status: "published", airDate: { gt: episode.airDate }, id: { not: episode.id } },
      orderBy: [{ airDate: "asc" }, { episodeNumber: "asc" }],
      select,
    }),
  ]);
  const tidy = (e: NeighborEpisode | null) => (e ? { ...e, title: cleanTitle(e.title) } : null);
  return { earlier: tidy(earlier), later: tidy(later) };
}
