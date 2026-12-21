import Link from "next/link";
import { OnboardingGate } from "@/components/auth/onboarding-gate";
import { getCounts, getCountsOrNull, fmt, fmtEpisodeCount } from "@/lib/queries/stats";
import { getOnThisDay, todayMonthDay } from "@/lib/queries/on-this-day";
import { countEpisodesAddedSince, getLatestTranscribedEpisodes } from "@/lib/queries/redesign";
import { THEMED_COLLECTIONS } from "@/lib/collections/themed-collections";
import { shortDate, durationWords } from "@/lib/format/short-date";
import { formatSeconds } from "@/lib/format/duration";
import { cleanTitle } from "@/lib/format/clean-title";
import { organizationJsonLd } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import { FREE_ORACLE_MONTHLY_LIMIT, getTier, INITIATE_ORACLE_MONTHLY_LIMIT } from "@/lib/subscription-tiers";
import { SearchBox } from "@/components/redesign/search-box";
import { GospelSignup } from "@/components/redesign/gospel-signup";
import { AskOracleArt, FindMomentArt, PsycheCardArt, TracePatternArt } from "@/components/redesign/art";

const initiateTier = getTier("access");

// ISR, not force-dynamic. The homepage has no per-visitor content: the session
// is read client-side (<OnboardingGate>, the user menu) and live status loads
// in the header. 60s bounds how stale the counts and lists can get.
export const revalidate = 60;

// "Six doorways" (redesign canvas): the five themed collections, then the lore.
const DOORS = [
  ...THEMED_COLLECTIONS.map((c) => ({ q: c.subtitle, name: c.title, href: `/collections/${c.slug}` })),
  { q: "What keeps getting referenced?", name: "Lore Archive", href: "/lore" },
];

const SUGGESTED = ["tarot", "tarot readings", "personal growth"];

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
  const [stats, latest, addedThisWeek, onThisDay] = await Promise.all([
    // null when the archive can't be read; the page says so instead of 0.
    getCountsOrNull(),
    // Transcribed episodes only: the newest stream is usually still in the
    // transcription queue for a day, and /episodes lists it meanwhile.
    getLatestTranscribedEpisodes(4).catch(() => []),
    countEpisodesAddedSince(7).catch(() => null),
    getOnThisDay(today).catch(() => ({ episodes: [], events: [] })),
  ]);

  const now = new Date();
  const asOf = now.toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
  const dayName = now.toLocaleDateString("en-US", { day: "numeric", month: "long", timeZone: "UTC" });
  const quotes = onThisDay.episodes.filter((e) => e.quote).slice(0, 3);

  return (
    <div className="cx">
      {/* Renders nothing; sends half-onboarded members to /onboarding. */}
      <OnboardingGate />

      {/* ── Hero: say what this is, start a search ──────────────────── */}
      <section className="cx-band-yellow">
        <div className="cx-wrap" style={{ paddingTop: 56, display: "flex", flexWrap: "wrap", gap: "40px 64px", alignItems: "center" }}>
          <div style={{ flex: "1 1 520px", minWidth: 0, display: "flex", flexDirection: "column", gap: 28, paddingBottom: 56 }}>
            <h1 className="cx-display cx-h1-hero">Every episode, searchable to the second.</h1>
            <p style={{ margin: 0, maxWidth: "50ch", fontSize: 20, lineHeight: 1.5 }}>
              Cult of Psyche is a live, unscripted show: tarot, consciousness, open panels and the strange edges
              of human behavior. This is its archive.
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <SearchBox />
              <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "0 20px", fontSize: 17 }}>
                <span>Try</span>
                {SUGGESTED.map((t) => (
                  <Link
                    key={t}
                    href={`/search?q=${encodeURIComponent(t)}`}
                    style={{ display: "inline-flex", alignItems: "center", minHeight: 44, fontWeight: 600, textUnderlineOffset: 4 }}
                  >
                    {t}
                  </Link>
                ))}
              </div>
            </div>
          </div>
          <div style={{ flex: "0 1 480px", margin: "0 auto -72px", position: "relative" }}>
            <PsycheCardArt />
          </div>
        </div>
      </section>

      {/* ── Latest: prove the archive is alive ─────────────────────── */}
      <section aria-labelledby="latest-heading" className="cx-wrap" style={{ paddingTop: 112, paddingBottom: 88, display: "flex", flexDirection: "column", gap: 28 }}>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "baseline", justifyContent: "space-between", gap: "8px 32px" }}>
          <h2 id="latest-heading" className="cx-display cx-h2">Latest episodes</h2>
          <p style={{ margin: 0, fontSize: 18 }}>
            {addedThisWeek !== null && addedThisWeek > 0 ? `${fmt(addedThisWeek)} added in the past 7 days. ` : ""}
            <Link href="/episodes" className="cx-strong-u">
              {stats ? `See all ${fmt(stats.episodes)}` : "See every episode"}
            </Link>
          </p>
        </div>
        {latest.length > 0 ? (
          <div className="cx-rows">
            {latest.map((e) => {
              const d = shortDate(e.airDate, now);
              const mins = durationWords(e.duration);
              return (
                <Link key={e.slug} href={`/episodes/${e.slug}`} className="cx-row">
                  <span className="cx-row-date">{d?.day ?? "Undated"}</span>
                  <span className="cx-row-title">{e.title}</span>
                  <span className="cx-row-meta">{mins ? `${mins}, full transcript` : "Full transcript"}</span>
                </Link>
              );
            })}
          </div>
        ) : (
          <p className="cx-muted" style={{ margin: 0 }}>The episode list can&rsquo;t be read right now. <Link href="/episodes">Open the episode archive</Link></p>
        )}
        <p className="cx-small cx-muted" style={{ margin: 0, lineHeight: 1.6 }}>
          {stats
            ? `${fmt(stats.people)} people, ${fmt(stats.segments)} transcript moments, ${stats.transcribedPct}% of episodes transcribed. As of ${asOf}. `
            : "Archive counts are unavailable right now. "}
          <Link href="/about/methodology" className="cx-u">How we count</Link>
        </p>
      </section>

      {/* ── Three ways in ───────────────────────────────────────────── */}
      <section className="cx-band-sky" aria-labelledby="ways-heading">
        <div className="cx-wrap" style={{ paddingTop: 88, paddingBottom: 88, display: "flex", flexDirection: "column", gap: 44 }}>
          <h2 id="ways-heading" className="cx-display cx-h2" style={{ maxWidth: "18ch" }}>
            Watch the show. Then see what the show reveals.
          </h2>
          <div className="cx-grid-auto">
            <Link href="/search" style={{ display: "flex", flexDirection: "column", gap: 18, textDecoration: "none" }}>
              <FindMomentArt />
              <span style={{ fontSize: 18, lineHeight: 1.5 }}>
                <strong className="cx-display" style={{ display: "block", fontSize: 40, marginBottom: 6 }}>Find a moment</strong>
                Search by person, subject, symbol or exact phrase, then jump to the timestamp.{" "}
                <strong className="cx-u">Search the archive</strong>
              </span>
            </Link>
            <Link href="/people" style={{ display: "flex", flexDirection: "column", gap: 18, textDecoration: "none" }}>
              <TracePatternArt />
              <span style={{ fontSize: 18, lineHeight: 1.5 }}>
                <strong className="cx-display" style={{ display: "block", fontSize: 40, marginBottom: 6 }}>Trace a pattern</strong>
                Follow recurring guests, shifting alliances and the themes the show keeps returning to.{" "}
                <strong className="cx-u">Browse people</strong>
              </span>
            </Link>
            <Link href="/oracle" style={{ display: "flex", flexDirection: "column", gap: 18, textDecoration: "none" }}>
              <AskOracleArt />
              <span style={{ fontSize: 18, lineHeight: 1.5 }}>
                <strong className="cx-display" style={{ display: "block", fontSize: 40, marginBottom: 6 }}>Ask the Oracle</strong>
                The Oracle answers from transcripts, lore and profiles, and cites the episode and timestamp.{" "}
                <strong className="cx-u">Ask {FREE_ORACLE_MONTHLY_LIMIT} questions free</strong>
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* ── New here? Six doorways ──────────────────────────────────── */}
      <section className="cx-band-red" aria-labelledby="doors-heading">
        <div className="cx-wrap" style={{ paddingTop: 88, paddingBottom: 88, display: "flex", flexWrap: "wrap", gap: "36px 72px" }}>
          <div style={{ flex: "1 1 300px", display: "flex", flexDirection: "column", gap: 16 }}>
            <h2 id="doors-heading" className="cx-display cx-h2">New here? Pick a question.</h2>
            <p style={{ margin: 0, maxWidth: "36ch", fontSize: 19, lineHeight: 1.5 }}>
              Six doorways into the archive. Each opens on the episodes that define it.
            </p>
            <Link href="/start-here" style={{ fontWeight: 700, textUnderlineOffset: 4, minHeight: 44, display: "inline-flex", alignItems: "center" }}>
              Or let the archive pick for you
            </Link>
          </div>
          <div className="cx-rows" style={{ flex: "2 1 520px", minWidth: 0 }}>
            {DOORS.map((d) => (
              <Link
                key={d.href}
                href={d.href}
                style={{ display: "flex", flexWrap: "wrap", alignItems: "baseline", justifyContent: "space-between", gap: "2px 24px", padding: "16px 0 18px", borderBottom: "1px solid #ffffff", textDecoration: "none" }}
              >
                <span className="cx-display" style={{ fontWeight: 500, fontSize: "clamp(30px, 3.2vw, 42px)", lineHeight: 1.05 }}>{d.q}</span>
                <span style={{ fontSize: 18, fontWeight: 600 }}>{d.name}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── Said on this day ────────────────────────────────────────── */}
      {quotes.length > 0 && (
        <section aria-labelledby="otd-heading" className="cx-wrap" style={{ paddingTop: 88, paddingBottom: 88, display: "flex", flexDirection: "column", gap: 36 }}>
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "baseline", justifyContent: "space-between", gap: "8px 32px" }}>
            <h2 id="otd-heading" className="cx-display cx-h2">Said on {dayName}</h2>
            <Link href="/on-this-day" style={{ fontSize: 18, fontWeight: 700, textUnderlineOffset: 4 }}>
              {onThisDay.episodes.length > 1 ? `All ${onThisDay.episodes.length} from this day` : "More from this day"}
            </Link>
          </div>
          <div className="cx-grid-auto" style={{ gap: 40 }}>
            {quotes.map((e) => {
              const q = e.quote!;
              const at = q.timestampSeconds != null ? formatSeconds(q.timestampSeconds) : null;
              const href = `/episodes/${e.slug}${q.timestampSeconds != null ? `?t=${q.timestampSeconds}` : ""}`;
              return (
                <figure key={q.id} style={{ margin: 0, display: "flex", flexDirection: "column", gap: 18 }}>
                  <blockquote className="cx-display" style={{ margin: 0, fontWeight: 500, fontSize: 36, lineHeight: 1.08 }}>
                    &ldquo;{q.text}&rdquo;
                  </blockquote>
                  <figcaption style={{ fontSize: 17, lineHeight: 1.5 }}>
                    {q.speaker ?? "Unattributed"}, {e.airDate.getUTCFullYear()}.{" "}
                    <Link href={href} style={{ fontWeight: 600, textUnderlineOffset: 4 }}>
                      {cleanTitle(e.title)}
                      {at ? `, at ${at}` : ""}
                    </Link>
                  </figcaption>
                </figure>
              );
            })}
          </div>
        </section>
      )}

      {/* ── Membership + the free Gospel ────────────────────────────── */}
      <section
        className="cx-wrap"
        style={{ paddingTop: quotes.length > 0 ? 0 : 88, paddingBottom: 96, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(380px, 100%), 1fr))", gap: 24 }}
      >
        <div className="cx-panel cx-panel-pad cx-on-dark" style={{ background: "#2545c4", color: "#ffffff", display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 18 }}>
          <h2 className="cx-display" style={{ fontSize: 52 }}>Go deeper for ${initiateTier.priceMonthly} a month</h2>
          <p style={{ margin: 0, fontSize: 18, lineHeight: 1.55 }}>
            {initiateTier.name} gives you {INITIATE_ORACLE_MONTHLY_LIMIT} Oracle questions a month, Decode Mode on
            every episode and the full Psychenomicon. Cancel any time.
          </p>
          <Link href="/premium" className="cx-btn cx-btn-yellow" style={{ marginTop: "auto" }}>Compare memberships</Link>
        </div>
        <div className="cx-card-outline" style={{ padding: "41px 33px", display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 18 }}>
          <h2 className="cx-display" style={{ fontSize: 52 }}>The Gospel of Psyche&rsquo;s Nightmares</h2>
          <p style={{ margin: 0, fontSize: 18, lineHeight: 1.55 }}>
            A dark scripture from the edge of the archive, free by email. No card needed, and you can
            unsubscribe any time.
          </p>
          <GospelSignup />
        </div>
      </section>

      {/* WebSite + SearchAction JSON-LD is emitted once in the root layout. */}
      <JsonLd data={organizationJsonLd(stats?.episodes)} />
    </div>
  );
}
