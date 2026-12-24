"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChapterCover } from "@/components/psychenomicon/chapter-cover";
import { PsychenomiconChronicleShell } from "./psychenomicon-chronicle-shell";
import { PageHero } from "@/components/ui/page-hero";

const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
function mLong(d: string | number | Date | null | undefined) { if (!d) return "Undated"; const dt = new Date(d); const ML="January,February,March,April,May,June,July,August,September,October,November,December".split(",");return ML[dt.getMonth()] + " " + dt.getFullYear(); }
function mKey(d: string | number | Date | null | undefined) { if (!d) return "undated"; const dt = new Date(d); return dt.getFullYear() + "-" + String(dt.getMonth() + 1).padStart(2, "0"); }

const CATHEDRAL = (
  <Image
    src="/images/art/cathedral.webp"
    alt="Woodcut print: a cathedral with a giant eye for its rose window grows out of an open book, and robed figures climb its stairs."
    width={2048}
    height={1152}
    sizes="100vw"
    priority
    className="h-[clamp(240px,42vw,640px)] w-full object-cover"
  />
);

const STATUS_DOT: Record<string, string> = {
  stable: "bg-accent-violet/60",
  contested: "bg-red-400",
  evolving: "bg-accent-gold",
};

type ChronicleChapter = {
  slug: string;
  chapterNumber: number;
  title?: string;
  status?: string;
  isMajorEvent?: boolean;
  artImageUrls?: unknown;
  episode?: { title?: string; airDate?: string | null } | null;
};
type ChronicleEntity = { slug: string; name: string; primaryArchetype?: string | null; status?: string };
type ChronicleThread = { slug: string; title: string; description?: string | null; status?: string };
type ChronicleData = {
  canRead: boolean;
  freeChapters?: { slug: string; chapterNumber: number; title: string }[];
  isAdmin?: boolean;
  chapterCount: number;
  entityCount: number;
  latest: ChronicleChapter[];
  majors: ChronicleChapter[];
  entities: ChronicleEntity[];
  activeThreads: ChronicleThread[];
};

export default function PsychenomiconChronicle() {
  const [data, setData] = useState<ChronicleData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/psychenomicon/chronicle").then(r => r.json()).then(d => { setData(d); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  if (loading || !data) return <PsychenomiconChronicleShell />;
  if (!data.canRead) return (
    <div className="min-h-screen bg-void">
      <PageHero
        tone="myth"
        title="The Psychenomicon"
        subtitle={
          <>
            A living book written from the archive: every episode becomes an illustrated chapter that
            tracks the people, conflicts and patterns running through the show.
            {data.chapterCount > 0 && <> {data.chapterCount.toLocaleString("en-US")} chapters so far.</>}
          </>
        }
      />
      {CATHEDRAL}
      <div className="mx-auto max-w-7xl space-y-8 px-5 py-12">
        {data.freeChapters && data.freeChapters.length > 0 && (
          <section aria-labelledby="free-chapters">
            <h2 id="free-chapters" className="text-[40px]">
              Read free
            </h2>
            <ul className="mt-3 divide-y divide-line-strong border-y border-ink">
              {data.freeChapters.map((c) => (
                <li key={c.slug}>
                  <Link href={`/psychenomicon/chapters/${c.slug}`} className="flex min-h-11 items-baseline gap-3 py-3 text-ink hover:underline hover:underline-offset-4">
                    <span className="font-mono text-[13px] text-ink-3">Ch. {c.chapterNumber}</span>
                    <span className="text-[17px]">{c.title}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <div className="flex flex-wrap gap-3">
          <Link href="/premium#access" className="press-btn border-2 border-ink text-ink hover:bg-press-pale gap-2">
            Read every chapter — Initiate+, $10/mo
          </Link>
          <Link href="/psychenomicon/book" className="press-btn border-2 border-ink text-ink hover:bg-press-pale">
            Or keep Volume I as a PDF — $5
          </Link>
        </div>
      </div>
    </div>
  );

  const { chapterCount, entityCount, latest, majors, entities, activeThreads } = data;
  const newest = latest?.[0] ?? null;

  // Group major events into month arcs for the timeline.
  const arcGroups: { key: string; label: string; rows: ChronicleChapter[] }[] = [];
  for (const c of majors ?? []) {
    const key = mKey(c.episode?.airDate ?? null);
    const last = arcGroups[arcGroups.length - 1];
    if (last && last.key === key) last.rows.push(c);
    else arcGroups.push({ key, label: mLong(c.episode?.airDate ?? null), rows: [c] });
  }

  return (
    <div className="min-h-screen bg-void">
      <PageHero
        tone="myth"
        title="The Psychenomicon"
        subtitle={
          <>
            A living record of evolving patterns.
            {chapterCount > 0 &&
              ` ${chapterCount.toLocaleString("en-US")} chapters, ${majors?.length ?? 0} major events, ${entityCount} entities and ${activeThreads.length} active threads.`}
          </>
        }
      />
      {CATHEDRAL}
      <div className="mx-auto flex max-w-7xl flex-wrap gap-3 px-5 pt-8">
        <Link href="/psychenomicon/chapters" className="press-btn bg-press-ink text-white hover:bg-press-blue">Full chronicle</Link>
        {newest && <Link href={"/psychenomicon/chapters/" + newest.slug} className="press-btn border-2 border-ink text-ink hover:bg-press-pale">Latest: chapter {newest.chapterNumber}</Link>}
        <Link href="/psychenomicon/book" className="press-btn border-2 border-ink text-ink hover:bg-press-pale">Volume I as a book</Link>
      </div>

      <div className="mx-auto max-w-7xl px-5 py-8 space-y-12">
        {/* Latest chapters */}
        {latest && latest.length > 0 && (
          <section className="space-y-3">
            <h2 className="text-[40px]">Latest chapters</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
              {latest.map((c) => (
                <Link
                  key={c.slug}
                  href={`/psychenomicon/chapters/${c.slug}`}
                  className="group flex items-center gap-3 border-t-2 border-ink py-3"
                >
                  <ChapterCover art={c.artImageUrls} size={36} />
                  <span className="min-w-0 flex-1">
                    <span className={`block font-mono text-[12px] text-ink-2`}>Chapter {c.chapterNumber}</span>
                    <span className="block truncate text-lg font-semibold group-hover:text-evidence">{c.title ?? c.episode?.title ?? "Untitled"}</span>
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Major events timeline */}
        {arcGroups.length > 0 && (
          <section className="space-y-4">
            <h2 className="text-[40px]">Major events</h2>
            {arcGroups.map((g) => (
              <div key={g.key} className="space-y-1.5">
                <h3 className="text-xl font-bold">{g.label}</h3>
                <div className="space-y-1.5">
                  {g.rows.map((c) => (
                    <Link
                      key={c.slug}
                      href={`/psychenomicon/chapters/${c.slug}`}
                      className="group flex items-center gap-4 border-b border-line-strong py-3"
                    >
                      <span className={`h-1.5 w-1.5 rounded-full flex-shrink-0 ${STATUS_DOT[c.status ?? "stable"] ?? STATUS_DOT.stable}`} />
                      <ChapterCover art={c.artImageUrls} size={32} />
                      <span className="font-mono w-28 flex-shrink-0 text-[17px] text-ink-2">Chapter {c.chapterNumber}</span>
                      <span className="flex-1 min-w-0 truncate text-lg font-semibold group-hover:text-evidence">{c.title ?? c.episode?.title ?? "Untitled"}</span>
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </section>
        )}

        {/* Entities + threads */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {entities && entities.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-[40px]">Entities tracked</h2>
              <div className="flex flex-wrap gap-2">
                {entities.map((e) => (
                  <Link key={e.slug} href={`/psychenomicon/entities/${e.slug}`} className="group rounded-md bg-elevated px-3 py-1.5 hover:bg-press-pale">
                    <span className="text-lg font-semibold group-hover:text-evidence">{e.name}</span>
                    {e.primaryArchetype && <span className="ml-1.5 font-mono text-[12px] text-text-muted">{e.primaryArchetype}</span>}
                  </Link>
                ))}
              </div>
            </section>
          )}

          {activeThreads && activeThreads.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-[40px]">Active threads</h2>
              <div className="space-y-1.5">
                {activeThreads.map((t) => (
                  <Link key={t.slug} href={`/psychenomicon/threads/${t.slug}`} className="border-t-2 border-ink pt-4 pb-5 group block">
                    <span className="text-lg font-semibold group-hover:text-evidence">{t.title}</span>
                    {t.description && <span className="block mt-0.5 truncate text-[12px] text-text-muted">{t.description}</span>}
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
