import Image from "next/image";
import Link from "next/link";
import { CatCourt } from "@/components/graphics/cat-court";
import { Doors } from "@/components/home/doors";
import { MembershipLadder } from "@/components/home/membership-ladder";
import { EpisodeRow } from "@/components/archive/episode-row";
import { SearchInput } from "@/components/search/search-input";
import { getEpisodeCards } from "@/lib/queries/episodes";
import { getCounts, getCountsOrNull, fmtEpisodeCount } from "@/lib/queries/stats";
import { getTopTopicsByEpisodes } from "@/lib/queries/analytics";
import { getDailyTransmission } from "@/lib/queries/daily";
import { OnThisDayStrip } from "@/components/on-this-day/on-this-day-strip";
import { getOnThisDay, todayMonthDay } from "@/lib/queries/on-this-day";
import { OnboardingGate } from "@/components/auth/onboarding-gate";
import { ArchiveDisclaimer } from "@/components/ui/archive-disclaimer";
import { GiftSignup } from "@/components/marketing/gift-signup";
import { PANEL } from "@/lib/cards/panel";
import { STREAMER } from "@/lib/cards/streamer";
import { formatDate } from "@/lib/format/date";
import { organizationJsonLd } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import { JoinFreeLink } from "@/components/auth/join-free-link";
import { FREE_ORACLE_MONTHLY_LIMIT } from "@/lib/subscription-tiers";

// ISR, not force-dynamic. The homepage has no per-visitor content left: the
// session is read client-side (<OnboardingGate>, the user menu) and live status refreshes through /api/live/status. Rendering on demand
// made the HTML `private, no-store`, so every visitor and every crawler paid
// full TTFB for a page that is identical for all of them.
//
// 60s matches the root layout and bounds how stale the daily quote,
// episode counts and recent-episode strip can get.
export const revalidate = 60;

// Four Chat Relics paintings shown beside the cards link.
const CARD_PREVIEW = ["stream-content", "stream-meow", "stream-simulation", "stream-diner"];

export async function generateMetadata() {
  const counts = await getCounts().catch(() => null);
  // One title and one description for search, Open Graph and Twitter, so every
  // preview sets the same expectation (2026-09-25 audit). The social copy used
  // to pitch "AI breakdowns" and "behavioral maps" while search described an
  // archive; the page itself describes an archive.
  // "Cult of Psyche" alone is read by search engines as Greek mythology (Rohde's
  // *Psyche: The Cult of Souls*), so the copy says what the show is: a live
  // YouTube stream (2026-10-19 audit).
  const title = "CultCodex — Cult of Psyche Livestream Archive & Transcripts";
  const description =
    // Kept under ~160 characters so search results show it whole.
    `Search ${fmtEpisodeCount(counts?.episodes ?? 0)} episodes of Cult of Psyche, the live tarot and open-panel YouTube show: full transcripts, guests, lore and recurring patterns.`;
  return {
    robots: { index: true, follow: true },
    alternates: { canonical: "/" },
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website" as const,
      url: "/",
      siteName: "CultCodex",
      locale: "en_US",
      // Required explicitly. Next replaces the `openGraph` object wholesale
      // rather than deep-merging it, so declaring one here without `images`
      // dropped the root layout's og:image and the page shipped with none -
      // every share of the homepage rendered as a bare text link.
      images: [{ url: "/images/site/og.jpg", width: 1200, height: 630, alt: "CultCodex - the Cult of Psyche archive" }],
    },
    twitter: {
      card: "summary_large_image" as const,
      title,
      description,
      // Same replacement rule as openGraph above - `summary_large_image` with
      // no image is the worst of both worlds.
      images: ["/images/site/og.jpg"],
    },
  };
}

export default async function HomePage() {
  const today = todayMonthDay();
  const [stats, latest, popularTopics, daily, onThisDay] = await Promise.all([
    // null when the archive can't be read; the page says so instead of 0.
    getCountsOrNull(),
    // Decoded episodes only. The newest stream is usually still in the
    // transcription queue for a day or so, and an episode without a transcript
    // in the most prominent list on the site undercuts the whole archive
    // pitch. It surfaces here as soon as its segments land; until then
    // /episodes has it.
    getEpisodeCards({ take: 4, orderBy: "airDate", order: "desc", hasTranscript: true }).catch(() => []),
    // Real, most-discussed topics become the suggested searches.
    getTopTopicsByEpisodes(3).catch(() => []),
    getDailyTransmission().catch(() => null),
    getOnThisDay(today).catch(() => ({ episodes: [], events: [] })),
  ]);
  const addedThisWeek = daily?.pulse.newEpisodes ?? 0;

  return (
    <>
      {/* Renders nothing; sends half-onboarded members to /onboarding. */}
      <OnboardingGate />

      {/* ── What this is, and the way in ───────────────────────────── */}
      <section className="on-dark overflow-hidden bg-press-ink text-white">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center">
          <div className="min-w-0 flex-1 basis-[460px] px-5 py-14 max-sm:basis-full lg:pl-[max(20px,calc((100vw-80rem)/2+20px))]">
            <h1 className="text-balance text-[clamp(58px,7vw,108px)] leading-[0.9]!">
              Step inside the Cult of Psyche.
            </h1>
            <p className="mt-7 max-w-[44ch] text-xl leading-normal text-press-pale">
              A live, unscripted show about tarot, consciousness and the strange edges of human behavior.{" "}
              {stats && `${stats.episodes.toLocaleString("en-US")} episodes, and you can search every word.`}
            </p>
            <p className="mt-8 flex flex-wrap gap-3.5">
              <JoinFreeLink
                label="Join free, open a card pack"
                className="press-btn bg-press-yellow text-press-ink hover:bg-white"
              />
              <Link href="/episodes" className="press-btn border-3 border-white hover:bg-white hover:text-press-ink">
                Watch the latest
              </Link>
            </p>
          </div>
          <Image
            src="/images/press/hero.svg"
            alt="A giant moth with eyes on its wings rises over a night sea as hooded pilgrims carry candles toward it."
            width={1100}
            height={1100}
            priority
            className="h-[clamp(320px,56vw,760px)] min-w-0 flex-[1.25] basis-[520px] object-cover object-[50%_30%] max-sm:basis-full sm:[mask-image:linear-gradient(90deg,transparent,#000_16%)]"
          />
        </div>
      </section>

      {/* ── Search ─────────────────────────────────────────────────── */}
      <section aria-label="Search the archive" className="bg-press-yellow text-press-ink">
        <div className="mx-auto max-w-7xl px-5 py-10">
          <SearchInput />
          {popularTopics.length > 0 && (
            <p className="mt-3 flex flex-wrap items-center gap-x-5 text-[17px]">
              <span>Try</span>
              {popularTopics.map((t) => (
                <Link
                  key={t.slug}
                  href={`/search?q=${encodeURIComponent(t.title)}`}
                  className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4"
                >
                  {t.title}
                </Link>
              ))}
            </p>
          )}
        </div>
      </section>

      <Doors />

      {/* ── Latest episodes, and the size of the archive ───────────── */}
      <section aria-labelledby="latest-heading" className="mx-auto max-w-7xl px-5 pb-22">
        <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2">
          <h2 id="latest-heading" className="heading-2">
            Latest episodes
          </h2>
          <p className="text-lg">
            {addedThisWeek > 0 && `${addedThisWeek.toLocaleString("en-US")} added in the past 7 days. `}
            <Link href="/episodes" className="press-link font-bold">
              See all{stats ? ` ${stats.episodes.toLocaleString("en-US")}` : ""}
            </Link>
          </p>
        </div>
        <div className="mt-7 border-t-3 border-ink">
          {latest.map((ep) => (
            <EpisodeRow key={ep.id} episode={ep} size="lg" />
          ))}
        </div>
        {stats ? (
          <p className="mt-7 text-[17px] leading-relaxed text-ink-2">
            {stats.people.toLocaleString("en-US")} people, {stats.segments.toLocaleString("en-US")} transcript moments,{" "}
            {stats.transcribedPct}% of episodes transcribed. As of {formatDate(new Date())}.{" "}
            <Link href="/about/methodology" className="press-link">
              How we count
            </Link>
          </p>
        ) : (
          <p role="status" className="mt-7 text-[17px] text-ink-2">
            Archive counts are unavailable right now. Try again in a few minutes.
          </p>
        )}
        <ArchiveDisclaimer className="mt-2" />
      </section>

      {/* ── The Oracle ─────────────────────────────────────────────── */}
      <section aria-labelledby="oracle-heading" className="on-dark bg-press-blue text-white">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center">
          <Image
            src="/images/press/oracle.svg"
            alt="A veiled priestess sits between a dark pillar and a light one, holding a scroll with an open eye."
            width={800}
            height={940}
            className="h-auto min-w-0 flex-1 basis-[420px] max-sm:basis-full"
          />
          <div className="flex min-w-0 flex-[1.1] basis-[460px] flex-col items-start gap-6 px-5 py-14 max-sm:basis-full sm:px-14">
            <h2 id="oracle-heading" className="heading-2">
              The Oracle has read everything.
            </h2>
            <p className="max-w-[46ch] text-xl leading-normal">
              Ask it a question. It answers from the show&rsquo;s own transcripts, lore and profiles, and cites the
              episode and timestamp, so you can check it.
            </p>
            <Link href="/oracle" className="press-btn bg-press-yellow text-press-ink hover:bg-white">
              Ask {FREE_ORACLE_MONTHLY_LIMIT} questions free
            </Link>
            <Link href="/tarot" className="inline-flex min-h-11 items-center text-lg font-semibold underline underline-offset-4">
              Rather draw a card? Pull a tarot reading
            </Link>
          </div>
        </div>
      </section>

      {/* ── The trading cards ──────────────────────────────────────── */}
      <section aria-labelledby="cards-heading" className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-18 gap-y-9 px-5 py-22">
        <div className="flex-1 basis-72">
          <h2 id="cards-heading" className="heading-2 text-balance">
            The chat has become cards.
          </h2>
          <p className="mt-4 max-w-[36ch] text-[19px] leading-normal">
            {STREAMER.length + PANEL.length} painted parody cards of the running jokes and the regulars. Every account
            also gets a free Initiation Pack.
          </p>
          <p className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link href="/cards" className="press-btn bg-press-yellow text-press-ink">
              Collect the cards
            </Link>
            <Link href="/cards/packs" className="press-link inline-flex min-h-11 items-center font-semibold">
              Open the pack store
            </Link>
          </p>
        </div>
        <div className="grid min-w-0 flex-[2] basis-[520px] grid-cols-2 gap-4 max-sm:basis-full sm:grid-cols-4">
          {CARD_PREVIEW.map((slug) => (
            <Image
              key={slug}
              src={`/cards/art/${slug}.webp`}
              alt=""
              width={800}
              height={800}
              sizes="(max-width: 640px) 45vw, 200px"
              className="h-auto w-full rounded-xl"
            />
          ))}
        </div>
      </section>

      <OnThisDayStrip day={today} episodes={onThisDay.episodes} />

      <MembershipLadder />

      {/* ── The free book ──────────────────────────────────────────── */}
      <CatCourt />
      <section aria-label="Free book" className="bg-press-ink px-5 pb-22 pt-14">
        {/* GiftSignup carries its own heading and copy. */}
        <GiftSignup source="gift:gospel" className="mx-auto max-w-3xl" />
      </section>

      {/* WebSite + SearchAction JSON-LD is emitted once in the root layout —
          avoid a second, conflicting WebSite block here. */}
      <JsonLd data={organizationJsonLd(stats?.episodes)} />
    </>
  );
}
