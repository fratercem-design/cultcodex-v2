import { Suspense, cache } from "react";
import { notFound } from "next/navigation";
import {
  getEpisodeBySlug,
  getRelatedEpisodes,
  getEpisodeNeighborsInEra,
} from "@/lib/queries/episodes";
import { prisma } from "@/lib/db";
import { getReactionCounts } from "@/lib/queries/reactions";
import { getEraForEpisode } from "@/lib/eras";
import { EraNeighbors } from "@/components/episodes/era-neighbors";
import { getCommentsForEpisode } from "@/lib/queries/comments";
import { buildMetadata, episodeJsonLd, jsonLdScript, detailBreadcrumbJsonLd, episodeMetaDescription } from "@/lib/seo";
import { AiNotice } from "@/components/ui/ai-notice";
import { getConfidenceTier } from "@/lib/format/confidence-tier";
import { trustedSummary } from "@/lib/format/speculative-summary";
import { renderWithTimestamps } from "@/lib/format/render-timestamps";
import { HumanReviewBadge } from "@/components/ui/human-review-badge";
import { SplitSummaryCard } from "@/components/episodes/split-summary";
import { EpisodeHero } from "@/components/episodes/episode-hero";
import { SectionCard } from "@/components/ui/section-card";
import { MetaRow } from "@/components/ui/meta-row";
import { StatusBadge } from "@/components/ui/status-badge";
import { EntityChipList } from "@/components/archive/entity-chip-list";
import { groupSegments } from "@/lib/transcript/group-segments";
import { isRecentStream } from "@/lib/format/recent-stream";
import { GuestGrid } from "@/components/episodes/guest-grid";
import { ShareButtons } from "@/components/ui/share-buttons";
import { EpisodeStatsPanel } from "@/components/episodes/episode-stats-panel";
import {
  EpisodeViewerProvider,
  ViewerReactionBar,
  ViewerFavoriteButton,
  ViewerWhatYouMissed,
  ViewerDecodePanel,
  ViewerTranscript,
  ViewerComments,
  ViewerYouTubeEmbed,
  ViewerRumbleEmbed,
  ViewerTabLayout,
  HideForMembers,
} from "@/components/episodes/episode-viewer";
import { formatDate } from "@/lib/format/date";
import { cleanTitle } from "@/lib/format/text";
import { formatDuration } from "@/lib/format/duration";
import { QuoteHighlightCard } from "@/components/episodes/quote-highlight-card";
import { TranscriptNotify } from "@/components/episodes/transcript-notify";
import { EpisodeCrossRef } from "@/components/episodes/episode-cross-ref";
import { EpisodeListItem } from "@/components/archive/episode-list-item";
import { RandomEpisodeButton } from "@/components/archive/random-episode-button";
import { TranscriptBadge } from "@/components/ui/transcript-badge";
import { ProvenanceBadge } from "@/components/ui/provenance-badge";
import { SuggestCorrection } from "@/components/ui/suggest-correction";
import { AnnotationSection } from "@/components/annotations/annotation-section";
import { getTier } from "@/lib/subscription-tiers";
import Link from "next/link";
import type { Metadata } from "next";

const initiateTier = getTier("access");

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
  // ("likely explores…", "without the availability of a transcript…"). They
  // contradict the transcript on this very page, so they are suppressed and
  // the page says "Summary pending" instead. See lib/format/speculative-summary.
  const summaryShort = trustedSummary(episode.summaryShort);
  const summaryLong = trustedSummary(episode.summaryLong);
  const summaryFacts = trustedSummary(episode.summaryFacts);
  const summaryThemes = summaryFacts ? trustedSummary(episode.summaryThemes) : null;

  const relatedEpisodes = await getRelatedEpisodes(episode.id, { limit: 6 }).catch(() => []);

  const favoriteCount = await prisma.favorite.count({
    where: { episodeId: episode.id },
  }).catch(() => 0);

  const [reactionCounts, commentsData] = await Promise.all([
    getReactionCounts(episode.id).catch(() => ({ fire: 0, eye: 0, moon: 0, skull: 0, wildcard: 0, userReactions: [] as string[] })),
    getCommentsForEpisode(episode.id, { take: 20 }).catch(() => ({ comments: [], totalCount: 0 })),
  ]);

  const epNum = episode.episodeNumber
    ? `EP.${String(episode.episodeNumber).padStart(3, "0")}`
    : null;

  const hasTranscript = episode.segments.length > 0;
  // Group raw caption cues into paragraph blocks on the server. Every word
  // still ships in the HTML — the transcript is the archive's SEO engine — but
  // a long episode renders ~1.2k rows instead of ~12k.
  const transcriptBlocks = hasTranscript ? groupSegments(episode.segments) : [];
  const confidenceTier = getConfidenceTier(episode.segments.length, !!summaryLong);
  // Decode data is member-only, so the cached page carries just the item
  // counts the locked "What You Missed" teaser shows (content blanked).
  // Members fetch the real data from /api/episodes/[slug]/viewer.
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

  // Separate hosts from actual guests — hosts should not appear in the guest list
  const actualGuests = episode.guests.filter(
    (g) => g.person.personType !== "host"
  );
  const hostGuests = episode.guests.filter(
    (g) => g.person.personType === "host"
  );

  // Era resolution — derived from airDate via static era config.
  const era = getEraForEpisode(episode.airDate);

  // Era neighbors (prev/next published episode within the same date range).
  const eraNeighbors =
    era && episode.airDate
      ? await getEpisodeNeighborsInEra({
          episodeId: episode.id,
          airDate: episode.airDate,
          eraDateStart: new Date(era.dateStart),
          eraDateEnd: era.dateEnd ? new Date(era.dateEnd) : null,
        }).catch(() => ({ previous: null, next: null }))
      : { previous: null, next: null };

  // Guest archetypes — soft-linked via personSlug on PsychenomiconEntity.
  // Used to annotate each guest in the grid with their primary archetype.
  const guestSlugs = actualGuests.map((g) => g.person.slug);
  const guestArchetypes = new Map<string, string>();
  if (guestSlugs.length > 0) {
    const entities = await prisma.psychenomiconEntity.findMany({
      where: { personSlug: { in: guestSlugs }, primaryArchetype: { not: null } },
      select: { personSlug: true, primaryArchetype: true },
    }).catch(() => []);
    for (const e of entities) {
      if (e.personSlug && e.primaryArchetype) {
        // Keep only the first canonical token of compound archetypes
        // (e.g. "Mirror/Gravity" → "Mirror") so the chip stays short.
        const firstToken = e.primaryArchetype.split(/[/&,|]| — |\s+and\s+/i)[0].trim();
        guestArchetypes.set(e.personSlug, firstToken || e.primaryArchetype);
      }
    }
  }

  // Default tab. An episode with a real summary opens on Overview; one
  // without opens on the Transcript, so the visitor lands on substance
  // instead of a "Summary pending" placeholder (2026-12-27 audit: the
  // blank Overview was the first thing a new visitor saw on fresh streams).
  const summaryMissing = !summaryFacts && !summaryLong;
  const transcriptTab = hasTranscript
    ? [{ id: "transcript", label: "Transcript", count: episode.segments.length }]
    : [];
  const tabs = [
    ...(summaryMissing ? transcriptTab : []),
    { id: "overview", label: "Overview" },
    ...(!summaryMissing ? transcriptTab : []),
    { id: "decode", label: "Decode", locked: true },
    { id: "quotes", label: "Quotes", count: episode.quotes.length },
    { id: "discussion", label: "Discussion", count: commentsData.totalCount },
  ];

  return (
    <EpisodeViewerProvider slug={episode.slug}>
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: jsonLdScript(
          episodeJsonLd({
            title: cleanTitle(episode.title),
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
            { name: cleanTitle(episode.title), path: `/episodes/${episode.slug}` }
          )
        ),
      }}
    />
    <EpisodeHero
      title={cleanTitle(episode.title)}
      subtitle={summaryShort ?? ""}
      episodeNumber={episode.episodeNumber}
      airDate={episode.airDate}
      duration={episode.duration}
      contentType={episode.contentType}
      series={episode.series ? { title: episode.series.title, slug: episode.series.slug } : null}
      era={era ? { id: era.id, label: era.label } : null}
    />
    <div className="mx-auto max-w-7xl px-5 pb-24 pt-9">
      <div className="grid gap-x-12 gap-y-10 lg:grid-cols-3">
        {/* Main content */}
        <div className="lg:col-span-2 space-y-6">
          <div className="on-dark space-y-5 rounded-[20px] bg-press-ink p-4 text-white sm:p-7">
            {episode.youtubeVideoId && episode.status !== "unavailable" ? (
              <ViewerYouTubeEmbed videoId={episode.youtubeVideoId} title={episode.title} />
            ) : episode.rumbleVideoId ? (
              // Rumble — used when YouTube has no playable copy
              <div className="relative aspect-video w-full overflow-hidden rounded-[10px]">
                <ViewerRumbleEmbed embedId={episode.rumbleEmbedId ?? episode.rumbleVideoId} title={episode.title} />
              </div>
            ) : (
              <div className="py-8">
                <h2 className="text-4xl">
                  {episode.status === "unavailable" ? "This video is gone" : "No video linked yet"}
                </h2>
                <p className="mt-3 max-w-[56ch] text-lg leading-normal">
                  {episode.status === "unavailable"
                    ? "It was made private or removed. The transcript, quotes and details the archive kept are below."
                    : "This episode is archived from its metadata. Check the transcript, summary and quotes below."}
                </p>
              </div>
            )}

            {((episode.youtubeVideoId && episode.status !== "unavailable") || episode.rumbleVideoId) && (
              <div className="flex flex-wrap gap-x-6 gap-y-2 text-lg font-semibold">
                {episode.youtubeVideoId && episode.status !== "unavailable" && (
                  <a
                    href={`https://www.youtube.com/watch?v=${episode.youtubeVideoId}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-press-yellow"
                  >
                    Watch on YouTube
                  </a>
                )}
                {episode.rumbleVideoId && (
                  <a
                    href={`https://rumble.com/${episode.rumbleVideoId}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-press-yellow"
                  >
                    Watch on Rumble
                  </a>
                )}
              </div>
            )}
          </div>

          {/* Reactions & Social */}
          <div className="flex items-center gap-2 flex-wrap">
            <ViewerReactionBar
              slug={episode.slug}
              initialCounts={reactionCounts}
            />
            <ViewerFavoriteButton
              slug={episode.slug}
              initialCount={favoriteCount}
            />
            <ShareButtons
              url={`/episodes/${episode.slug}`}
              title={episode.title}
              type="episode"
            />
            <SuggestCorrection
              entityType="episode"
              entityTitle={episode.title}
            />
          </div>

          {/* What You Missed */}
          <ViewerWhatYouMissed slug={episode.slug} teaser={decodeTeaser} />

          {/* Tab layout */}
          <Suspense fallback={<div className="h-40" />}>
            <ViewerTabLayout tabs={tabs} prerender={["transcript"]}>
              {{
                overview: (
                  <div className="space-y-6">
                    {/* Summary — split view (new) or legacy single-blob (old) */}
                    {summaryFacts ? (
                      <SplitSummaryCard
                        summaryFacts={summaryFacts}
                        summaryThemes={summaryThemes}
                        youtubeVideoId={episode.youtubeVideoId}
                        confidenceTier={confidenceTier}
                        isHumanReviewed={episode.isHumanReviewed}
                        humanReviewedAt={episode.humanReviewedAt}
                      />
                    ) : summaryLong ? (
                      <SectionCard headingLevel={2} title="Summary">
                        <p className="text-sm text-text-primary leading-relaxed">
                          {renderWithTimestamps(summaryLong, episode.youtubeVideoId)}
                        </p>
                        <div className="mt-3 flex flex-wrap items-center gap-2">
                          {episode.isHumanReviewed && (
                            <HumanReviewBadge reviewedAt={episode.humanReviewedAt} variant="full" />
                          )}
                          <AiNotice tier={confidenceTier} />
                        </div>
                      </SectionCard>
                    ) : hasTranscript ? (
                      <SectionCard headingLevel={2} title="Summary">
                        <p className="font-display text-[15px] leading-relaxed text-ink-2">
                          Summary pending. The full transcript is available now in the{" "}
                          <span className="font-semibold text-ink">Transcript</span> tab.
                        </p>
                      </SectionCard>
                    ) : null}

                    {/* Guests (inline for mobile) — hosts filtered out */}
                    {actualGuests.length > 0 && (
                      <SectionCard headingLevel={2} title={`Guests (${actualGuests.length})`}>
                        <div className="flex flex-wrap gap-1.5">
                          {actualGuests.map((g) => (
                            <Link
                              key={g.person.slug}
                              href={`/people/${g.person.slug}`}
                              className="inline-flex items-center rounded border border-border bg-surface px-2 py-0.5 font-mono text-[12px] text-text-primary hover:border-accent-gold/30 hover:text-accent-gold-text transition-colors"
                            >
                              {g.person.displayName}
                            </Link>
                          ))}
                        </div>
                      </SectionCard>
                    )}

                    {/* Topics (inline for mobile) */}
                    {episode.topics.length > 0 && (
                      <SectionCard headingLevel={2} title={`Topics (${episode.topics.length})`}>
                        <div className="flex flex-wrap gap-1.5">
                          {episode.topics.map((t) => (
                            <Link
                              key={t.topic.slug}
                              href={`/topics/${t.topic.slug}`}
                              className="inline-flex items-center rounded border border-border bg-surface px-2 py-0.5 font-mono text-[12px] text-text-primary hover:border-accent-cyan/30 hover:text-accent-cyan transition-colors"
                            >
                              {t.topic.title}
                            </Link>
                          ))}
                        </div>
                      </SectionCard>
                    )}

                    {/* Transcript status — show when no transcript */}
                    {!hasTranscript && (
                      <SectionCard headingLevel={2} title="Transcript">
                        <div className="flex items-center gap-3 py-2">
                          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-surface border border-border">
                            <span className="font-mono text-[12px] text-text-muted">░░░</span>
                          </div>
                          <div>
                            {/* A new stream with no segments is queued, not
                                missing: the daily pipeline transcribes it
                                (2026-11 audit — the old copy blamed disabled
                                captions for yesterday's stream). */}
                            {isRecentStream(episode.airDate) ? (
                              <>
                                <p className="font-mono text-xs text-text-primary">Transcript in the queue</p>
                                <p className="font-mono text-[12px] text-text-muted mt-0.5">
                                  New streams are usually transcribed within a day or two of airing.
                                  Search and the Oracle pick it up as soon as it lands.
                                </p>
                              </>
                            ) : (
                              <>
                                <p className="font-mono text-xs text-text-muted">No transcript available yet</p>
                                <p className="font-mono text-[12px] text-text-muted mt-0.5">
                                  {episode.youtubeVideoId
                                    ? "Captions weren't available for this video, so it needs transcribing from the audio. Get notified when it's done:"
                                    : "No video source linked to transcribe from."}
                                </p>
                              </>
                            )}
                          </div>
                        </div>
                        <TranscriptNotify episodeSlug={episode.slug} />
                      </SectionCard>
                    )}

                    {/* Related episodes */}
                    {relatedEpisodes.length > 0 && (
                      <section>
                        <SectionCard headingLevel={2} title={`Related Episodes (${relatedEpisodes.length})`}>
                          <div className="grid gap-3 sm:grid-cols-2">
                            {relatedEpisodes.map((ep) => (
                              <EpisodeListItem headingLevel={3}
                                key={ep.id}
                                slug={ep.slug}
                                title={ep.title}
                                episodeNumber={ep.episodeNumber}
                                airDate={ep.airDate}
                                summaryShort={trustedSummary(ep.summaryShort)}
                              />
                            ))}
                          </div>
                        </SectionCard>
                      </section>
                    )}

                    <div className="mt-4 flex justify-center">
                      <RandomEpisodeButton />
                    </div>

                    {/* Go Deeper — topic rabbit holes */}
                    {(() => {
                      const topicsWithDesc = episode.topics
                        .filter((t) => t.topic.description && t.topic.description.length > 20)
                        .slice(0, 3);
                      if (topicsWithDesc.length === 0) return null;
                      return (
                        <SectionCard headingLevel={2} title="Go deeper">
                          <p className="text-xs text-text-muted mb-4">
                            Explore the ideas at the heart of this episode
                          </p>
                          <div className="grid gap-3 sm:grid-cols-3">
                            {topicsWithDesc.map(({ topic: t }) => {
                              const desc = t.description!.split("\n\n")[0];
                              return (
                                <Link
                                  key={t.slug}
                                  href={`/topics/${t.slug}`}
                                  className="group flex flex-col gap-1.5 rounded-lg border border-border bg-surface p-3 transition-all hover:border-accent-cyan/30 hover:bg-elevated"
                                >
                                  <span className="font-mono text-xs font-semibold text-accent-cyan group-hover:underline line-clamp-1">
                                    {t.title}
                                  </span>
                                  <span className="text-[12px] text-text-muted leading-relaxed line-clamp-3">
                                    {desc}
                                  </span>
                                  <span className="mt-auto font-mono text-[12px] text-text-muted group-hover:text-accent-cyan transition-colors">
                                    Explore topic →
                                  </span>
                                </Link>
                              );
                            })}
                          </div>
                        </SectionCard>
                      );
                    })()}
                  </div>
                ),
                ...(hasTranscript ? {
                  // Transcripts are PUBLIC — full text, server-rendered, indexable.
                  // This is the archive's SEO engine: thousands of pages of real,
                  // long-tail-searchable content. Premium value lives in the
                  // interactive tools (Oracle, Decode, Red Room, annotations),
                  // not behind the words themselves.
                  //
                  // "Indexable" only holds because this tab is listed in
                  // `prerender` above: the layout otherwise renders just the
                  // active tab, which left the transcript out of the canonical
                  // URL's HTML entirely (it only existed inside the JSON-LD and
                  // RSC <script> payloads, which are not page text to Google).
                  transcript: (
                    <ViewerTranscript
                      blocks={transcriptBlocks}
                      hasVideoEmbed={!!episode.youtubeVideoId || !!episode.rumbleEmbedId}
                      episodeSlug={episode.slug}
                    />
                  ),
                } : {}),
                decode: (
                  <ViewerDecodePanel />
                ),
                quotes: (
                  <div className="space-y-4">
                    {episode.quotes.length > 0 ? (
                      episode.quotes.map((q) => (
                        <QuoteHighlightCard
                          key={q.id}
                          id={q.id}
                          text={q.text}
                          speakerName={q.speaker?.displayName}
                          speakerAvatarUrl={q.speaker?.avatarUrl}
                          speakerSlug={q.speaker?.slug}
                          speakerType={q.speaker?.personType}
                          timestampSeconds={q.timestampSeconds}
                        />
                      ))
                    ) : (
                      <p className="py-4 text-center font-mono text-xs text-text-muted">
                        No quotes extracted from this episode
                      </p>
                    )}
                  </div>
                ),
                discussion: (
                  <div className="space-y-6">
                    <SectionCard headingLevel={2} title={`Comments (${commentsData.totalCount})`}>
                      <ViewerComments
                        slug={episode.slug}
                        initialComments={JSON.parse(JSON.stringify(commentsData.comments))}
                        initialTotalCount={commentsData.totalCount}
                      />
                    </SectionCard>
                    <SectionCard headingLevel={2} title="Community Annotations">
                      <AnnotationSection
                        targetType="episode"
                        targetId={episode.slug}
                        returnPath={`/episodes/${episode.slug}`}
                        label="Connections, corrections, and context added by Initiate+ members."
                      />
                    </SectionCard>
                  </div>
                ),
              }}
            </ViewerTabLayout>
          </Suspense>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Meta */}
          <SectionCard headingLevel={2} title="Details">
            <div className="space-y-0">
              {epNum && <MetaRow label="Episode" value={epNum} />}
              <MetaRow label="Aired" value={formatDate(episode.airDate)} />
              <MetaRow label="Duration" value={formatDuration(episode.duration)} />
              {/* Only show status when it's notable (not published) */}
              {episode.status !== "published" && (
                <MetaRow
                  label="Status"
                  value={<StatusBadge label={episode.status} variant={episode.status === "unavailable" ? "muted" : "green"} />}
                />
              )}
              {episode.contentType && episode.contentType !== "original" && (
                <MetaRow
                  label="Type"
                  value={
                    <StatusBadge
                      label={episode.contentType.toUpperCase()}
                      variant={episode.contentType === "livestream" ? "purple" : "muted"}
                    />
                  }
                />
              )}
              <MetaRow
                label="Transcript"
                value={<TranscriptBadge segmentCount={episode.segments.length} />}
              />
              <MetaRow
                label="Source"
                value={
                  <ProvenanceBadge
                    hasTranscript={hasTranscript}
                    hasSummary={!!summaryLong}
                  />
                }
              />
              {episode.series && (
                <MetaRow label="Series" value={episode.series.title} />
              )}
              {/* The opaque "Data: D 45%" grade was removed (2026-09 audit):
                  an internal completeness score read as a verdict on the
                  episode. Transcript + Source rows above say what exists. */}
            </div>
          </SectionCard>

          {/* Stats */}
          <EpisodeStatsPanel
            guestCount={actualGuests.length}
            quoteCount={episode.quotes.length}
            segmentCount={episode.segments.length}
            reactionTotal={reactionCounts.fire + reactionCounts.eye + reactionCounts.moon + reactionCounts.skull + reactionCounts.wildcard}
            commentCount={commentsData.totalCount}
          />

          {/* Upgrade CTA — hidden client-side once the viewer is a member */}
          <HideForMembers>
            <section className="on-dark rounded-[20px] bg-press-blue p-6 text-white">
              <h2 className="text-4xl">See under the surface</h2>
              <ul className="mt-4">
                {[
                  "Decode Mode: AI analysis of every episode",
                  "Ask the Oracle across the whole archive",
                  "The Psychenomicon, the archive's living myth engine",
                  "Add annotations and help shape the canon",
                ].map((f) => (
                  <li key={f} className="border-t border-white py-2.5 text-[17px] leading-snug">
                    {f}
                  </li>
                ))}
              </ul>
              <Link href="/premium" className="press-btn mt-3 w-full bg-press-yellow text-press-ink hover:bg-white">
                Join for ${initiateTier.priceMonthly} a month
              </Link>
            </section>
          </HideForMembers>

          {/* Guests — hosts filtered out */}
          <GuestGrid
            guests={actualGuests.map((g) => ({
              displayName: g.person.displayName,
              slug: g.person.slug,
              avatarUrl: g.person.avatarUrl,
              personType: g.person.personType,
            }))}
            archetypes={guestArchetypes}
          />

          {/* Topics */}
          {episode.topics.length > 0 && (
            <SectionCard>
              <EntityChipList
                title="Topics"
                entities={episode.topics.map((t) => ({
                  label: t.topic.title,
                  slug: t.topic.slug,
                  type: "topic" as const,
                }))}
              />
            </SectionCard>
          )}

          {/* Semantic cross-references — related moments from other episodes */}
          {(summaryShort || episode.topics.length > 0) && (
            <Suspense fallback={null}>
              <EpisodeCrossRef
                episodeId={episode.id}
                concept={
                  summaryShort ||
                  [episode.title, episode.topics[0]?.topic.title]
                    .filter(Boolean)
                    .join(" — ")
                }
              />
            </Suspense>
          )}

          {/* Lore */}
          {episode.loreEntries.length > 0 && (
            <SectionCard>
              <EntityChipList
                title="Lore"
                entities={episode.loreEntries.map((l) => ({
                  label: l.loreEntry.title,
                  slug: l.loreEntry.slug,
                  type: "lore" as const,
                }))}
              />
            </SectionCard>
          )}
        </div>
      </div>
      <EraNeighbors previous={eraNeighbors.previous} next={eraNeighbors.next} />
    </div>
    </EpisodeViewerProvider>
  );
}
