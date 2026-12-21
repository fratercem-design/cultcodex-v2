import { Suspense, cache } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { getEpisodeBySlug, getRelatedEpisodes } from "@/lib/queries/episodes";
import { getAdjacentEpisodes } from "@/lib/queries/redesign";
import { prisma } from "@/lib/db";
import { getReactionCounts } from "@/lib/queries/reactions";
import { getCommentsForEpisode } from "@/lib/queries/comments";
import { buildMetadata, episodeJsonLd, jsonLdScript, detailBreadcrumbJsonLd, episodeMetaDescription } from "@/lib/seo";
import { trustedSummary } from "@/lib/format/speculative-summary";
import { renderWithTimestamps } from "@/lib/format/render-timestamps";
import { groupSegments } from "@/lib/transcript/group-segments";
import { isRecentStream } from "@/lib/format/recent-stream";
import { cleanTitle } from "@/lib/format/clean-title";
import { formatSeconds } from "@/lib/format/duration";
import { durationWords } from "@/lib/format/short-date";
import { getTier } from "@/lib/subscription-tiers";
import { ShareButtons } from "@/components/ui/share-buttons";
import { TranscriptNotify } from "@/components/episodes/transcript-notify";
import { EpisodeCrossRef } from "@/components/episodes/episode-cross-ref";
import { AnnotationSection } from "@/components/annotations/annotation-section";
import { DateCell } from "@/components/redesign/date-cell";
import { PlayIcon } from "@/components/redesign/art";
import {
  EpisodeViewerProvider,
  ViewerReactionBar,
  ViewerFavoriteButton,
  ViewerWhatYouMissed,
  ViewerDecodePanel,
  ViewerCxTranscript,
  ViewerComments,
  ViewerYouTubeEmbed,
  ViewerRumbleEmbed,
  HideForMembers,
} from "@/components/episodes/episode-viewer";

const initiateTier = getTier("access");
const longDate = (d: Date) =>
  new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" }).format(d);

// ISR: rendered on first visit as a signed-out visitor with no query string,
// then served from cache (refreshed at most every 10 minutes). Nothing here
// may read cookies, headers or searchParams, or the route goes dynamic again.
// Per-viewer state and member-only Decode data load client-side through
// components/episodes/episode-viewer.
export const revalidate = 600;

export async function generateStaticParams() {
  return [];
}

// generateMetadata and the page both need the episode; cache() makes them
// share one query per request instead of running the large include twice.
const loadEpisode = cache(getEpisodeBySlug);

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const episode = await loadEpisode(slug);

  if (!episode) {
    return buildMetadata({
      title: "Episode Not Found",
      description: "This episode could not be found.",
      path: `/episodes/${slug}`,
    });
  }

  return buildMetadata({
    title: episode.title,
    // No searchText fallback: it is a keyword blob, not prose. Without a
    // trusted summary the helper writes a plain description from the title.
    description: episodeMetaDescription(episode.title, trustedSummary(episode.summaryShort)),
    path: `/episodes/${episode.slug}`,
    image: episode.thumbnailUrl ?? null,
  });
}

export default async function EpisodeDetailPage({ params }: PageProps) {
  const { slug } = await params;
  // Only a null result means "no such episode". A failed query must throw so
  // the visitor gets a retryable 5xx; swallowing it here served real episodes
  // as 404s whenever the DB pool timed out.
  const episode = await loadEpisode(slug);

  if (!episode) notFound();

  // AI summaries written before a transcript existed guess from the title
  // ("likely explores…"). They contradict the transcript on this very page, so
  // they are suppressed and the page says "Summary pending" instead.
  const summaryShort = trustedSummary(episode.summaryShort);
  const summaryLong = trustedSummary(episode.summaryLong);
  const summaryFacts = trustedSummary(episode.summaryFacts);
  const summaryThemes = summaryFacts ? trustedSummary(episode.summaryThemes) : null;

  const [relatedEpisodes, favoriteCount, reactionCounts, commentsData, adjacent] = await Promise.all([
    getRelatedEpisodes(episode.id, { limit: 6 }).catch(() => []),
    prisma.favorite.count({ where: { episodeId: episode.id } }).catch(() => 0),
    getReactionCounts(episode.id).catch(() => ({ fire: 0, eye: 0, moon: 0, skull: 0, wildcard: 0, userReactions: [] as string[] })),
    getCommentsForEpisode(episode.id, { take: 20 }).catch(() => ({ comments: [], totalCount: 0 })),
    getAdjacentEpisodes({ id: episode.id, airDate: episode.airDate }).catch(() => ({ earlier: null, later: null })),
  ]);

  const title = cleanTitle(episode.title);
  const hasTranscript = episode.segments.length > 0;
  // Raw caption cues are grouped into paragraphs on the server. Every word
  // still ships in the HTML: the transcript is the archive's SEO engine.
  const transcriptBlocks = hasTranscript ? groupSegments(episode.segments) : [];
  // Decode data is member-only, so the cached page carries just the item
  // counts the locked "What You Missed" teaser shows (content blanked).
  const decode = episode.decodeData as {
    manipulation_signals?: unknown[];
    power_dynamics?: { shifts?: unknown[] };
    key_patterns?: unknown[];
  } | null;
  const decodeTeaser = decode
    ? {
        manipulation_signals: (decode.manipulation_signals ?? []).map(() => ({ tactic: "", who: "", evidence: "" })),
        power_dynamics: { shifts: (decode.power_dynamics?.shifts ?? []).map(() => "") },
        key_patterns: (decode.key_patterns ?? []).map(() => ""),
      }
    : null;

  // Hosts are not guests.
  const actualGuests = episode.guests.filter((g) => g.person.personType !== "host");
  const playableYouTube = !!episode.youtubeVideoId && episode.status !== "unavailable";
  const playableRumble = !!episode.rumbleVideoId && (!episode.youtubeVideoId || episode.status === "unavailable");
  const hasVideoEmbed = playableYouTube || (playableRumble && !!(episode.rumbleEmbedId ?? episode.rumbleVideoId));
  const minutes = durationWords(episode.duration);
  const firstAt = transcriptBlocks[0]?.startSeconds ?? 0;

  return (
    <EpisodeViewerProvider slug={episode.slug}>
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: jsonLdScript(
          episodeJsonLd({
            title,
            slug: episode.slug,
            description: summaryShort ?? summaryLong ?? null,
            airDate: episode.airDate,
            thumbnailUrl: episode.thumbnailUrl,
            youtubeVideoId: episode.youtubeVideoId,
            duration: episode.duration,
            // Transcript excerpt for the VideoObject schema (capped so it
            // signals rich content without doubling page weight).
            transcript: episode.segments.length
              ? episode.segments.map((s) => s.text).join(" ").slice(0, 5000)
              : null,
          })
        ),
      }}
    />
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: jsonLdScript(
          detailBreadcrumbJsonLd(
            { name: "Archive", path: "/episodes" },
            { name: title, path: `/episodes/${episode.slug}` }
          )
        ),
      }}
    />
    <div className="cx">
      <div className="cx-wrap" style={{ paddingTop: 40, paddingBottom: 72, display: "flex", flexDirection: "column", gap: 36 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <p style={{ margin: 0, fontSize: 18 }}>
            <Link href="/episodes" style={{ fontWeight: 600, textUnderlineOffset: 4 }}>Episodes</Link>
            {episode.series ? (
              <>
                {", "}
                <Link href={`/series/${episode.series.slug}`} style={{ fontWeight: 600, textUnderlineOffset: 4 }}>{episode.series.title}</Link>
              </>
            ) : null}
            {episode.episodeNumber ? `, no. ${episode.episodeNumber}` : ""}
            {episode.airDate ? `, ${longDate(episode.airDate)}` : ""}
            {minutes ? `, ${minutes}` : ""}
          </p>
          <h1 className="cx-display cx-h1-md">{title}</h1>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: "40px 48px", alignItems: "flex-start" }}>
          <div style={{ flex: "3 1 560px", minWidth: 0, display: "flex", flexDirection: "column", gap: 32 }}>
            {/* ── Player ──────────────────────────────────────────── */}
            <div id="episode-player" className="cx-panel cx-on-dark" style={{ background: "#14143a", color: "#ffffff", padding: "clamp(16px, 3vw, 36px)", display: "flex", flexDirection: "column", gap: 24 }}>
              {playableYouTube ? (
                <ViewerYouTubeEmbed videoId={episode.youtubeVideoId!} title={title} />
              ) : playableRumble ? (
                <div style={{ position: "relative", width: "100%", aspectRatio: "16 / 9", borderRadius: 10, overflow: "hidden", background: "#000" }}>
                  <ViewerRumbleEmbed embedId={episode.rumbleEmbedId ?? episode.rumbleVideoId!} title={title} />
                </div>
              ) : (
                <div style={{ aspectRatio: "16 / 9", borderRadius: 10, border: "2px solid #3a3b66", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10, padding: 24, textAlign: "center" }}>
                  <p className="cx-display" style={{ fontSize: 40 }}>
                    {episode.status === "unavailable" ? "Video unavailable" : "No video linked yet"}
                  </p>
                  <p style={{ margin: 0, fontSize: 18, maxWidth: "44ch" }}>
                    {episode.status === "unavailable"
                      ? "This episode\u2019s video was made private or removed. The transcript, summary and quotes are still here."
                      : "This episode is archived from its details. Read the transcript, summary and quotes below."}
                  </p>
                </div>
              )}
              <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "16px 20px" }}>
                {playableYouTube && (
                  <a
                    href={`https://www.youtube.com/watch?v=${episode.youtubeVideoId}${firstAt ? `&t=${firstAt}s` : ""}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="cx-btn cx-btn-yellow"
                    style={{ minHeight: 56, fontSize: 19 }}
                  >
                    <PlayIcon />
                    Watch on YouTube
                  </a>
                )}
                {episode.rumbleVideoId && (
                  <a href={`https://rumble.com/${episode.rumbleVideoId}`} target="_blank" rel="noopener noreferrer" style={{ fontWeight: 700, fontSize: 18, textUnderlineOffset: 4 }}>
                    Watch on Rumble
                  </a>
                )}
                {hasVideoEmbed && hasTranscript && (
                  <span style={{ fontSize: 17 }}>The video loads from {playableYouTube ? "YouTube" : "Rumble"}. Timestamps in the transcript play it from there.</span>
                )}
              </div>
            </div>

            {/* ── What happened ───────────────────────────────────── */}
            <section aria-labelledby="what-heading" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <h2 id="what-heading" className="cx-display cx-h2-44">What happened</h2>
              {summaryFacts || summaryLong ? (
                <>
                  <p style={{ margin: 0, maxWidth: "66ch", fontSize: 19, lineHeight: 1.6, whiteSpace: "pre-line" }}>
                    {renderWithTimestamps((summaryFacts ?? summaryLong)!, episode.youtubeVideoId)}
                  </p>
                  {summaryThemes ? (
                    <>
                      <h3 style={{ margin: "8px 0 0", fontSize: 19, fontWeight: 700 }}>Themes</h3>
                      <p style={{ margin: 0, maxWidth: "66ch", fontSize: 18, lineHeight: 1.6, whiteSpace: "pre-line" }}>
                        {renderWithTimestamps(summaryThemes, episode.youtubeVideoId)}
                      </p>
                    </>
                  ) : null}
                  <p className="cx-small cx-muted" style={{ margin: 0, maxWidth: "66ch" }}>
                    {episode.isHumanReviewed
                      ? `Summary generated by AI from the transcript, then checked by a person${episode.humanReviewedAt ? ` on ${longDate(episode.humanReviewedAt)}` : ""}. `
                      : "Summaries are AI-generated from the transcript and can be wrong. "}
                    <Link href="/corrections" className="cx-u">Suggest a correction</Link>
                  </p>
                </>
              ) : (
                <p style={{ margin: 0, maxWidth: "66ch", fontSize: 19, lineHeight: 1.6 }}>
                  {hasTranscript
                    ? "Summary pending. The full transcript is already here."
                    : "This episode has no summary yet. It gets one once its transcript lands."}
                </p>
              )}
            </section>

            {(actualGuests.length > 0 || episode.topics.length > 0 || episode.loreEntries.length > 0) && (
              <section aria-labelledby="who-heading" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                <h2 id="who-heading" className="cx-display cx-h2-44">Who and what</h2>
                {actualGuests.length > 0 && (
                  <p style={{ margin: 0, fontSize: 18, lineHeight: 1.7 }}>
                    <strong>On the panel: </strong>
                    {actualGuests.map((g, i) => (
                      <span key={g.person.slug}>
                        {i > 0 ? ", " : ""}
                        <Link href={`/people/${g.person.slug}`} style={{ textUnderlineOffset: 4 }}>{g.person.displayName}</Link>
                      </span>
                    ))}
                  </p>
                )}
                {episode.topics.length > 0 && (
                  <p style={{ margin: 0, fontSize: 18, lineHeight: 1.7 }}>
                    <strong>Topics: </strong>
                    {episode.topics.map((t, i) => (
                      <span key={t.topic.slug}>
                        {i > 0 ? ", " : ""}
                        <Link href={`/topics/${t.topic.slug}`} style={{ textUnderlineOffset: 4 }}>{t.topic.title}</Link>
                      </span>
                    ))}
                  </p>
                )}
                {episode.loreEntries.length > 0 && (
                  <p style={{ margin: 0, fontSize: 18, lineHeight: 1.7 }}>
                    <strong>Lore: </strong>
                    {episode.loreEntries.map((l, i) => (
                      <span key={l.loreEntry.slug}>
                        {i > 0 ? ", " : ""}
                        <Link href={`/lore/${l.loreEntry.slug}`} style={{ textUnderlineOffset: 4 }}>{l.loreEntry.title}</Link>
                      </span>
                    ))}
                  </p>
                )}
              </section>
            )}
          </div>

          {/* ── Transcript ────────────────────────────────────────── */}
          <section aria-labelledby="transcript-heading" style={{ flex: "2 1 340px", minWidth: 0, display: "flex", flexDirection: "column", gap: 16 }}>
            <h2 id="transcript-heading" className="cx-display cx-h2-44">Transcript</h2>
            {hasTranscript ? (
              <ViewerCxTranscript blocks={transcriptBlocks} hasVideoEmbed={hasVideoEmbed} />
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 12, borderTop: "3px solid #14143a", paddingTop: 18 }}>
                {/* A new stream with no segments is queued, not missing: the
                    daily pipeline transcribes it (2026-11 audit). */}
                <p style={{ margin: 0, fontSize: 19, fontWeight: 600 }}>
                  {isRecentStream(episode.airDate) ? "Transcript in the queue" : "No transcript yet"}
                </p>
                <p style={{ margin: 0, fontSize: 18, lineHeight: 1.55 }}>
                  {isRecentStream(episode.airDate)
                    ? "New streams are usually transcribed within a day or two of airing. Search and the Oracle pick it up as soon as it lands."
                    : episode.youtubeVideoId
                      ? "Captions weren\u2019t available for this video, so it needs transcribing from the audio."
                      : "No video source is linked to transcribe from."}
                </p>
                <div className="cx-panel cx-on-dark" style={{ background: "#14143a", color: "#ffffff", padding: "8px 20px 20px" }}>
                  <TranscriptNotify episodeSlug={episode.slug} />
                </div>
              </div>
            )}
          </section>
        </div>

        {/* ── Earlier / later ─────────────────────────────────────── */}
        {(adjacent.earlier || adjacent.later) && (
          <nav aria-label="Neighbouring episodes" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(320px, 100%), 1fr))", gap: 24, borderTop: "3px solid #14143a", paddingTop: 28 }}>
            {adjacent.earlier ? (
              <Link href={`/episodes/${adjacent.earlier.slug}`} rel="prev" style={{ display: "flex", flexDirection: "column", gap: 6, textDecoration: "none" }}>
                <span style={{ fontSize: 17 }}>Earlier{adjacent.earlier.episodeNumber ? `, no. ${adjacent.earlier.episodeNumber}` : ""}</span>
                <span style={{ fontSize: 23, lineHeight: 1.25, fontWeight: 600 }}>{adjacent.earlier.title}</span>
              </Link>
            ) : <span />}
            {adjacent.later ? (
              <Link href={`/episodes/${adjacent.later.slug}`} rel="next" style={{ display: "flex", flexDirection: "column", gap: 6, textDecoration: "none" }}>
                <span style={{ fontSize: 17 }}>Later{adjacent.later.episodeNumber ? `, no. ${adjacent.later.episodeNumber}` : ""}</span>
                <span style={{ fontSize: 23, lineHeight: 1.25, fontWeight: 600 }}>{adjacent.later.title}</span>
              </Link>
            ) : null}
          </nav>
        )}

        {/* ── Quotes ──────────────────────────────────────────────── */}
        {episode.quotes.length > 0 && (
          <section aria-labelledby="quotes-heading" style={{ display: "flex", flexDirection: "column", gap: 28 }}>
            <h2 id="quotes-heading" className="cx-display cx-h2">Said in this episode</h2>
            <div className="cx-grid-auto" style={{ gap: 40 }}>
              {episode.quotes.slice(0, 9).map((q) => (
                <figure key={q.id} style={{ margin: 0, display: "flex", flexDirection: "column", gap: 14 }}>
                  <blockquote className="cx-display" style={{ margin: 0, fontWeight: 500, fontSize: 32, lineHeight: 1.1 }}>
                    &ldquo;{q.text}&rdquo;
                  </blockquote>
                  <figcaption style={{ fontSize: 17, lineHeight: 1.5 }}>
                    {q.speaker ? <Link href={`/people/${q.speaker.slug}`} style={{ fontWeight: 600, textUnderlineOffset: 4 }}>{q.speaker.displayName}</Link> : "Unattributed"}
                    {q.timestampSeconds != null ? `, at ${formatSeconds(q.timestampSeconds)}` : ""}
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>
        )}

        {/* ── Related ─────────────────────────────────────────────── */}
        {relatedEpisodes.length > 0 && (
          <section aria-labelledby="related-heading" style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <h2 id="related-heading" className="cx-display cx-h2-44">Related episodes</h2>
            <div className="cx-rows">
              {relatedEpisodes.map((ep) => (
                <Link key={ep.id} href={`/episodes/${ep.slug}`} className="cx-row cx-row-sm">
                  <DateCell date={ep.airDate} />
                  <span className="cx-row-title">{cleanTitle(ep.title)}</span>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* ── Members and community ─────────────────────────────────── */}
      {/* These tools keep the dark system they were built in; they sit on
          one dark band so the light page around them stays clean. */}
      <section aria-labelledby="community-heading" className="cx-legacy-band">
        <div className="cx-wrap" style={{ paddingTop: 56, paddingBottom: 72, display: "flex", flexDirection: "column", gap: 28 }}>
          <h2 id="community-heading" className="cx-display cx-h2-44" style={{ color: "#f4f5f7" }}>Decode, react and discuss</h2>
          <div className="flex flex-wrap items-center gap-2">
            <ViewerReactionBar slug={episode.slug} initialCounts={reactionCounts} />
            <ViewerFavoriteButton slug={episode.slug} initialCount={favoriteCount} />
            <ShareButtons url={`/episodes/${episode.slug}`} title={episode.title} type="episode" />
          </div>
          <ViewerWhatYouMissed slug={episode.slug} teaser={decodeTeaser} />
          <ViewerDecodePanel />
          <HideForMembers>
            <p style={{ margin: 0, fontSize: 18, lineHeight: 1.55, color: "#ebe3d2" }}>
              Decode Mode, the Oracle across the whole archive, the Psychenomicon and annotations come with{" "}
              <Link href="/premium" style={{ color: "#f6c61c", fontWeight: 700 }}>{initiateTier.name}, ${initiateTier.priceMonthly} a month</Link>.
            </p>
          </HideForMembers>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(420px, 100%), 1fr))", gap: 32 }}>
            <div>
              <h3 style={{ margin: "0 0 12px", fontSize: 20, fontWeight: 700, color: "#f4f5f7" }}>Comments ({commentsData.totalCount})</h3>
              <ViewerComments
                slug={episode.slug}
                initialComments={JSON.parse(JSON.stringify(commentsData.comments))}
                initialTotalCount={commentsData.totalCount}
              />
            </div>
            <div>
              <h3 style={{ margin: "0 0 12px", fontSize: 20, fontWeight: 700, color: "#f4f5f7" }}>Community annotations</h3>
              <AnnotationSection
                targetType="episode"
                targetId={episode.slug}
                returnPath={`/episodes/${episode.slug}`}
                label="Connections, corrections, and context added by Initiate+ members."
              />
            </div>
          </div>
          {/* Semantic cross-references: related moments from other episodes */}
          {(summaryShort || episode.topics.length > 0) && (
            <Suspense fallback={null}>
              <EpisodeCrossRef
                episodeId={episode.id}
                concept={summaryShort || [episode.title, episode.topics[0]?.topic.title].filter(Boolean).join(" — ")}
              />
            </Suspense>
          )}
        </div>
      </section>
    </div>
    </EpisodeViewerProvider>
  );
}
