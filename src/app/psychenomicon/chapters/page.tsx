export const dynamic = "force-dynamic";

import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { isSubscribed } from "@/lib/subscription";
import Link from "next/link";
import type { Metadata } from "next";
import { ChapterCover } from "@/components/psychenomicon/chapter-cover";
import { DEFAULT_FREE_COUNT, envFreeChapterNumbers } from "@/lib/psychenomicon";
import { PageHero } from "@/components/ui/page-hero";

export const metadata: Metadata = {
  alternates: { canonical: "/psychenomicon/chapters" },
  title: "The Chronicle — All Chapters — CultCodex",
  description: "Every chapter of the Psychenomicon, in order — the complete chronicle of the Cult of Psyche, drawn from real transcripts.",
};

const PER_PAGE = 60;
const STATUS_DOT: Record<string, string> = {
  stable: "bg-accent-violet/60",
  contested: "bg-red-400",
  evolving: "bg-accent-gold",
};

type ChapterRow = {
  slug: string;
  chapterNumber: number;
  title: string;
  status: string;
  isMajorEvent: boolean;
  artImageUrls: unknown;
  episode: { episodeNumber: number | null; title: string; airDate: Date | null } | null;
};

// Chapters are 1:1 with episodes; the chronicle is read in broadcast
// order (episode air date), grouped by month. chapterNumber is just a
// stable id (and the slug), not the chronological rank.
const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
function monthLabel(airDate: Date | null): string {
  if (!airDate) return "Undated";
  const d = new Date(airDate);
  return `${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

export default async function ChaptersIndexPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const user = await getCurrentUser();
  const canRead = !!user && (user.role === "admin" || (await isSubscribed(user.id).catch(() => false)));

  const sp = await searchParams;
  const total = await prisma.psychenomiconChapter.count().catch(() => 0);
  const totalPages = Math.max(1, Math.ceil(total / PER_PAGE));
  const page = Math.min(totalPages, Math.max(1, parseInt(sp.page ?? "1", 10) || 1));

  const chapters: ChapterRow[] = await prisma.psychenomiconChapter
    .findMany({
      orderBy: { episode: { airDate: "asc" } },
      skip: (page - 1) * PER_PAGE,
      take: PER_PAGE,
      select: {
        slug: true, chapterNumber: true, title: true, status: true, isMajorEvent: true, artImageUrls: true,
        episode: { select: { episodeNumber: true, title: true, airDate: true } },
      },
    })
    .catch(() => []);

  // Same rule as getFreePreviewChapterNumbers, minus its second airDate-sorted
  // query: the earliest chapters are exactly the head of page 1 of this list.
  const freeChapterNumbers =
    envFreeChapterNumbers() ??
    (page === 1 ? chapters.slice(0, DEFAULT_FREE_COUNT).map((c) => c.chapterNumber) : []);

  // Group the page's chapters under month headers (chronological).
  const groups: { label: string; rows: ChapterRow[] }[] = [];
  for (const c of chapters) {
    const label = monthLabel(c.episode?.airDate ?? null);
    const last = groups[groups.length - 1];
    if (last && last.label === label) last.rows.push(c);
    else groups.push({ label, rows: [c] });
  }

  const pageHref = (p: number) => `/psychenomicon/chapters?page=${p}`;

  return (
    <div className="min-h-screen bg-void">
      <PageHero
        tone="myth"
        title="The Chronicle"
        subtitle={
          <>
            {total.toLocaleString("en-US")} chapters, in broadcast order. Page {page} of {totalPages}. Part of{" "}
            <Link href="/psychenomicon" className="font-semibold underline underline-offset-4">
              the Psychenomicon
            </Link>
            .
          </>
        }
      />

      <div className="mx-auto max-w-7xl px-5 py-8 space-y-8">
        {!canRead && (
          <div className="rounded-[20px] bg-press-pale p-6 sm:p-8 flex flex-wrap items-center justify-between gap-2">
            <p className="font-mono text-[12px] text-text-muted">
              <span className="text-xl font-bold text-ink">Free preview</span>
A few chapters are unsealed for all. The full chronicle is Initiate+.
            </p>
            <Link href="/premium#access" className="font-mono text-[12px] font-bold text-accent-gold-text underline underline-offset-4">
              Become Initiate+ — $10/mo
            </Link>
          </div>
        )}
        {groups.map((g) => (
          <section key={g.label} className="space-y-2">
            <p className="font-mono text-[12px] uppercase text-accent-gold-text sticky top-0 bg-void/90 py-1.5 z-10">
              {g.label}
            </p>
            <div className="space-y-1.5">
              {g.rows.map((c) => {
                const s = c.status ?? "stable";
                const free = freeChapterNumbers.includes(c.chapterNumber);
                return (
                  <Link
                    key={c.slug}
                    href={`/psychenomicon/chapters/${c.slug}`}
                    className={`group flex items-center gap-3 rounded border px-4 py-2.5 transition-all ${
                      c.isMajorEvent
                        ? "border-accent-gold/30 bg-accent-gold/5 hover:bg-accent-gold/10"
                        : "border-border bg-surface hover:border-accent-violet/30 hover:bg-accent-violet/5"
                    }`}
                  >
                    <span className={`h-1.5 w-1.5 rounded-full flex-shrink-0 ${STATUS_DOT[s] ?? STATUS_DOT.stable}`} />
                    <ChapterCover art={c.artImageUrls} size={32} />
                    <span className={`font-mono text-[12px] w-16 flex-shrink-0 ${c.isMajorEvent ? "text-accent-gold-text" : "text-text-muted"}`}>
                      CH.{String(c.chapterNumber).padStart(3, "0")}{c.isMajorEvent && " ✦"}
                    </span>
                    <span className={`flex-1 min-w-0 truncate font-mono text-xs group-hover:text-accent-violet-text transition-colors ${c.isMajorEvent ? "text-accent-gold-text" : "text-text-primary"}`}>
                      {c.title}
                    </span>
                    {c.episode?.episodeNumber != null && (
                      <span className="font-mono text-[12px] text-text-muted flex-shrink-0 hidden sm:inline">
                        EP.{String(c.episode.episodeNumber).padStart(3, "0")}
                      </span>
                    )}
                    {!canRead && (
                      free ? (
                        <span className="rounded-md bg-elevated px-2 py-0.5 text-[15px] font-semibold text-ink first-letter:uppercase flex-shrink-0">
                          Free
                        </span>
                      ) : (
                        <span className="flex-shrink-0 font-mono text-[12px] text-text-muted" aria-label="Initiate+ only">
                          🔒
                        </span>
                      )
                    )}
                  </Link>
                );
              })}
            </div>
          </section>
        ))}

        {/* Pagination */}
        <nav className="flex items-center justify-between gap-3 border-t border-border pt-6" aria-label="Pagination">
          {page > 1 ? (
            <Link href={pageHref(page - 1)} className="font-mono text-[12px] text-accent-violet-text underline underline-offset-4">
              ← Earlier
            </Link>
          ) : <span />}
          <span className="font-mono text-[12px] text-text-muted">{page} / {totalPages}</span>
          {page < totalPages ? (
            <Link href={pageHref(page + 1)} className="font-mono text-[12px] text-accent-violet-text underline underline-offset-4">
              Later
            </Link>
          ) : <span />}
        </nav>
      </div>
    </div>
  );
}
