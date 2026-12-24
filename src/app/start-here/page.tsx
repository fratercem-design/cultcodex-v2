// ISR, not force-dynamic: the same for every visitor. 60s because the root
// layout's revalidate = 60 caps every page anyway.
export const revalidate = 60;

import Link from "next/link";
import { PageHero } from "@/components/ui/page-hero";
import { ArchiveDisclaimer } from "@/components/ui/archive-disclaimer";
import { getCounts } from "@/lib/queries/stats";
import { DOORWAYS } from "@/lib/doorways";
import type { Metadata } from "next";
import { getTier, INITIATE_ORACLE_MONTHLY_LIMIT } from "@/lib/subscription-tiers";

const initiateTier = getTier("access");

export const metadata: Metadata = {
  alternates: { canonical: "/start-here" },
  title: "Start Here — CultCodex",
  description:
    "New to Cult of Psyche, the live tarot and open-panel YouTube show? Six doorways into the archive: pick a theme and start with the episodes that define it.",
};

export default async function StartHerePage() {
  // Falls back to zeros so the build (and CI, which has no database) can prerender it.
  const stats = await getCounts().catch(() => ({
    episodes: 0, segments: 0, people: 0, topics: 0,
    lore: 0, quotes: 0, totalHours: 0,
    transcribedEpisodes: 0, transcribedPct: 0,
  }));
  const n = (value: number) => value.toLocaleString("en-US");

  return (
    <>
      <PageHero
        tone="archive"
        title="Start here"
        subtitle="Cult of Psyche is a live streaming show: unscripted panels between a host and rotating guests on consciousness, the occult, AI, human psychology, and whatever was happening that day."
      />

      <div className="mx-auto max-w-7xl px-5 pb-22 pt-14">
        <div className="grid gap-x-16 gap-y-6 text-xl leading-normal lg:grid-cols-2">
          <p className="max-w-[56ch]">
            The show went dark for years. It came back in October 2024 with the same format and a
            different frequency. Guests became recurring figures, dynamics became lore, conflicts
            became mythology.
          </p>
          <p className="max-w-[56ch]">
            <strong>CultCodex is what that became.</strong> Every episode indexed, every figure
            profiled, every recurring pattern extracted into an archive you can search.
          </p>
        </div>
        <dl className="mt-12 grid grid-cols-2 gap-x-6 gap-y-8 border-t-3 border-ink pt-6 sm:grid-cols-3 lg:grid-cols-6">
          {[
            { value: n(stats.episodes), label: "Episodes" },
            { value: `${n(stats.totalHours)}+`, label: "Hours" },
            { value: n(stats.people), label: "People" },
            { value: n(stats.segments), label: "Moments indexed" },
            { value: n(stats.quotes), label: "Quotes" },
            { value: n(stats.lore), label: "Lore entries" },
          ].map((s) => (
            <div key={s.label} className="flex flex-col-reverse justify-end">
              <dt className="mt-1 text-[17px] text-ink-2">{s.label}</dt>
              <dd className="font-gothic text-5xl font-bold leading-none">{s.value}</dd>
            </div>
          ))}
        </dl>
      </div>

      {/* ── Six doorways, the primary way in ───────────────────────── */}
      <section aria-labelledby="doorways-heading" className="on-dark bg-press-red text-white">
        <div className="mx-auto max-w-7xl px-5 py-22">
          <h2 id="doorways-heading" className="heading-2">
            Start with what&rsquo;s pulling on you
          </h2>
          <p className="mt-4 max-w-[48ch] text-xl leading-normal">
            The archive keeps returning to these six territories. Pick the one that resonates right now.
          </p>
          <ul className="mt-10 grid gap-x-14 border-t-3 border-white lg:grid-cols-2">
            {DOORWAYS.map((d) => (
              <li key={d.href} className="border-b border-white">
                <Link href={d.href} className="group block py-6">
                  <h3 className="font-gothic text-[clamp(30px,3.2vw,42px)] font-medium leading-tight group-hover:underline group-hover:decoration-2 group-hover:underline-offset-4">
                    {d.question}
                  </h3>
                  <p className="mt-1 text-lg font-semibold">{d.title}</p>
                  <p className="mt-2 max-w-[54ch] text-[17px] leading-normal">{d.description}</p>
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-8 flex flex-wrap gap-x-8 text-lg font-semibold">
            {[
              { href: "/episodes", label: "All episodes" },
              { href: "/topics", label: "All topics" },
              { href: "/search", label: "Search instead" },
            ].map((l) => (
              <Link key={l.href} href={l.href} className="inline-flex min-h-11 items-center underline underline-offset-4">
                {l.label}
              </Link>
            ))}
          </p>
        </div>
      </section>

      {/* ── Worth knowing first ────────────────────────────────────── */}
      <section aria-labelledby="knowing-heading" className="mx-auto max-w-7xl px-5 py-22">
        <h2 id="knowing-heading" className="heading-2">
          Three things worth knowing
        </h2>
        <div className="mt-9 grid gap-x-10 gap-y-10 md:grid-cols-3">
          {[
            {
              title: "The archive captures behavior",
              body: "“Who said what” is the surface. CultCodex tracks what happened underneath: recurring tactics, shifting dynamics, and behavioral signatures across hundreds of appearances.",
            },
            {
              title: "The chaos had structure",
              body: "From outside, livestream panels look random. Inside the archive, the same dynamics repeat with different guests in different eras. The Psychenomicon maps what keeps recurring and what it means.",
            },
            {
              title: "The record is still being written",
              body: "New episodes enter and new patterns are extracted, so what you see today is a snapshot and not a finished work.",
            },
          ].map((c) => (
            <div key={c.title} className="border-t-3 border-ink pt-5">
              <h3 className="font-gothic text-[34px] font-semibold leading-none">{c.title}</h3>
              <p className="mt-4 text-lg leading-normal text-ink-2">{c.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Quiz, Oracle, membership ───────────────────────────────── */}
      <div className="mx-auto grid max-w-7xl gap-6 px-5 pb-22 lg:grid-cols-3">
        <section className="flex flex-col rounded-[20px] bg-press-yellow p-7 text-press-ink">
          <h2 className="text-[40px]">Let the archive find you</h2>
          <p className="mb-7 mt-4 text-lg leading-normal">
            Three questions, about 30 seconds. You get five episodes, three people and two Oracle prompts
            chosen from your answers.
          </p>
          <Link href="/start-here/quiz" className="press-btn mt-auto self-start bg-press-ink text-white">
            Find your path
          </Link>
        </section>
        <section className="on-dark flex flex-col rounded-[20px] bg-press-ink p-7 text-white">
          <h2 className="text-[40px]">Ask the Oracle anything</h2>
          <p className="mb-7 mt-4 text-lg leading-normal">
            An AI that answers from the archive and cites it. Ask about a person, a pattern or an episode.
            Try &ldquo;What patterns repeat across every major conflict?&rdquo;
          </p>
          <Link href="/oracle" className="press-btn mt-auto self-start bg-press-yellow text-press-ink">
            Open the Oracle
          </Link>
        </section>
        <section className="on-dark flex flex-col rounded-[20px] bg-press-blue p-7 text-white">
          <h2 className="text-[40px]">Initiate+ opens the rest</h2>
          <ul className="mb-7 mt-4 space-y-2 text-lg leading-snug">
            {[
              "Behavioral patterns from every panel",
              "Your own file of saved signals and quotes",
              "The whole Psychenomicon",
              `${INITIATE_ORACLE_MONTHLY_LIMIT} Oracle questions a month`,
            ].map((item) => (
              <li key={item} className="border-b border-white/50 pb-2">
                {item}
              </li>
            ))}
          </ul>
          <Link href="/premium" className="press-btn mt-auto self-start bg-white text-press-ink">
            See plans from ${initiateTier.priceMonthly} a month
          </Link>
        </section>
      </div>

      {/* ── Full map ───────────────────────────────────────────────── */}
      <section aria-labelledby="map-heading" className="mx-auto max-w-7xl px-5 pb-24">
        <div className="border-t-3 border-ink pt-8">
          <h2 id="map-heading" className="heading-2">
            The full map
          </h2>
          <div className="mt-10 grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                label: "Voices and moments",
                items: [
                  { href: "/people", label: "People", desc: `${n(stats.people)} hosts and guests` },
                  { href: "/quotes", label: "Quotes", desc: `${n(stats.quotes)} memorable moments` },
                  { href: "/lore", label: "Lore", desc: "The show's mythology, entry by entry" },
                  { href: "/members", label: "Members", desc: "The community" },
                  { href: "/timeline", label: "Timeline", desc: "All episodes in order" },
                ],
              },
              {
                label: "Discovery",
                items: [
                  { href: "/search", label: "Search", desc: "Full text across the archive" },
                  { href: "/graph", label: "Relationship map", desc: "Who appeared with whom" },
                  { href: "/topics", label: "Topics", desc: "Every theme and concept" },
                  { href: "/collections", label: "Collections", desc: "Episodes grouped by theme" },
                  { href: "/episodes", label: "Episodes", desc: `${n(stats.episodes)} episodes` },
                ],
              },
              {
                label: "Going deeper",
                items: [
                  { href: "/oracle", label: "Oracle", desc: "AI answers from the full archive" },
                  { href: "/psychenomicon", label: "Psychenomicon", desc: "Chapters, entities and threads" },
                  { href: "/psychenomicon/entities", label: "Entities", desc: "Tracked figures across the archive" },
                  { href: "/lexicon", label: "Lexicon", desc: "Panelverse terms defined" },
                  { href: "/premium", label: "Initiate+", desc: `$${initiateTier.priceMonthly} a month` },
                ],
              },
            ].map((group) => (
              <nav key={group.label} aria-label={group.label}>
                <h3 className="mb-3 font-gothic text-3xl font-semibold leading-none">{group.label}</h3>
                <ul className="border-t border-line-strong">
                  {group.items.map((item) => (
                    <li key={item.href} className="border-b border-line-strong">
                      <Link href={item.href} className="group block py-3">
                        <span className="text-lg font-semibold group-hover:text-evidence">{item.label}</span>
                        <span className="block text-base leading-snug text-ink-2">{item.desc}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>
        <ArchiveDisclaimer variant="full" />
      </section>
    </>
  );
}
