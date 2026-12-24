import { Suspense } from "react";
import { reconcileAppearanceCount } from "@/lib/format/reconcile-counts";
import { notFound, redirect } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { getPersonBySlug, getCoAppearances, getPersonEpisodeDates } from "@/lib/queries/people";
import { prisma } from "@/lib/db";
import { Prisma } from "@/generated/prisma/client";
import { buildMetadata, jsonLdScript, breadcrumbListJsonLd, personMetaDescription, personMetaTitle } from "@/lib/seo";
import { AiNotice } from "@/components/ui/ai-notice";
import { ERAS, getEraForEpisode } from "@/lib/eras";
import { archetypeToSlug, splitArchetypes } from "@/lib/queries/archetypes";
import { EntityHero } from "@/components/ui/entity-hero";
import { EntityGlanceBar } from "@/components/ui/entity-glance-bar";
import { EntityStatsPanel } from "@/components/ui/entity-stats-panel";
import { SectionCard } from "@/components/ui/section-card";
import { MetaRow } from "@/components/ui/meta-row";
import { StatusBadge } from "@/components/ui/status-badge";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { ShareButtons } from "@/components/ui/share-buttons";
import { EntityChipList } from "@/components/archive/entity-chip-list";
import { EpisodeListItem } from "@/components/archive/episode-list-item";
import { QuoteHighlightCard } from "@/components/episodes/quote-highlight-card";
import { formatDate } from "@/lib/format/date";
import { fixThumbnailUrl } from "@/lib/format/thumbnail";
import { editorialFrame } from "@/lib/format/editorial-frame";
import { getExternalLinks } from "@/lib/format/external-links";
import { ArchiveNotice } from "@/components/notices/archive-notice";
import { SuggestCorrection } from "@/components/ui/suggest-correction";
import { PersonSigil } from "@/components/ui/person-sigil";
import { ArchetypeTimeline } from "@/components/people/archetype-timeline";
import { ArchetypeCard } from "@/components/people/archetype-card";
import { PersonMediaSection, type PersonMediaItem } from "@/components/people/person-media-section";
import { PersonCrossRef } from "@/components/people/person-cross-ref";
import { RelationshipDossier } from "@/components/people/relationship-dossier";
import { getRelationshipDossier } from "@/lib/queries/relationships";
import {
  PERSON_TYPE_LABEL as PERSON_TYPE_LABELS,
  PERSON_TYPE_BADGE as PERSON_TYPE_VARIANTS,
} from "@/lib/people/person-type";
import type { Metadata } from "next";
import { isIndexablePerson } from "@/lib/people/noise-slugs";
import { cardArtUrl } from "@/lib/card-art";
import { cardsForPerson } from "@/lib/cards/person-cards";

// ── Lore Summary renderer ─────────────────────────────────────────────────────
// Handles two formats:
//   1. Flat prose — render as paragraphs (legacy)
//   2. Sectioned markdown with ## headers — unified codex-entry card
function LoreSummaryCard({ loreSummary, appearanceCount }: { loreSummary: string; appearanceCount: number }) {
  const hasSections = /^##\s+\S/m.test(loreSummary);

  if (!hasSections) {
    return (
      <SectionCard headingLevel={2} title="Codex Entry">
        {loreSummary.split(/\n{2,}/).map((para, i) => (
          <p key={i} className="text-sm text-text-primary leading-relaxed mb-3 last:mb-0">
            {editorialFrame(para.trim())}
          </p>
        ))}
        <AiNotice className="mt-3" />
      </SectionCard>
    );
  }

  const sections: Array<{ heading: string; body: string }> = [];
  const parts = loreSummary.split(/^##\s+/m).filter(Boolean);
  for (const part of parts) {
    const newline = part.indexOf("\n");
    const heading = newline === -1 ? part.trim() : part.slice(0, newline).trim();
    const body = newline === -1 ? "" : part.slice(newline + 1).trim();
    sections.push({ heading, body });
  }

  const SECTION_SIGILS: Record<string, string> = {
    overview: "◈",
    storylines: "⬡",
    controversies: "⚡",
    "key relationships": "◉",
  };

  function renderBody(body: string) {
    return body.split(/\n{2,}|\n(?=[-•*])/).map((para, i) => {
      const trimmed = para.trim();
      if (!trimmed) return null;
      if (/^[-•*]\s/.test(trimmed)) {
        const bullets = trimmed.split(/\n/).filter((l) => l.trim()).map((l) => l.replace(/^[-•*]\s*/, "").trim());
        return (
          <ul key={i} className="space-y-1 mb-3 last:mb-0">
            {bullets.map((b, j) => (
              <li key={j} className="flex gap-2 text-sm text-text-primary leading-relaxed">
                <span className="text-accent-gold-text flex-shrink-0 mt-0.5">·</span>
                <span>{editorialFrame(reconcileAppearanceCount(b, appearanceCount))}</span>
              </li>
            ))}
          </ul>
        );
      }
      return (
        <p key={i} className="text-sm text-text-primary leading-relaxed mb-3 last:mb-0">
          {editorialFrame(reconcileAppearanceCount(trimmed, appearanceCount))}
        </p>
      );
    });
  }

  return (
    <div className="border-t-3 border-ink">
      {/* Codex entry header */}
      <div className="flex items-center justify-between py-3">
        <h2 className="text-[34px]">Codex entry</h2>
      </div>

      {/* Sections */}
      <div className="divide-y divide-border/60">
        {sections.map(({ heading, body }) => {
          const sigil = SECTION_SIGILS[heading.toLowerCase()] ?? "◇";
          const isControversy = heading.toLowerCase() === "controversies";
          return (
            <div key={heading} className={`px-4 py-4 ${isControversy ? "bg-red-950/10" : ""}`}>
              <div className="flex items-center gap-2 mb-3">
                <span className={`font-mono text-xs ${isControversy ? "text-red-400" : "text-accent-gold-text"}`}>
                  {sigil}
                </span>
                <h4 className={`font-mono text-[12px] uppercase tracking-[0.12em] font-semibold ${isControversy ? "text-red-400" : "text-text-muted"}`}>
                  {heading}
                </h4>
              </div>
              {renderBody(body)}
            </div>
          );
        })}
      </div>

      {/* AI-generated notice */}
      <div className="border-t border-border/60 px-4 py-2.5">
        <AiNotice />
      </div>
    </div>
  );
}

export const revalidate = 600;

export async function generateStaticParams() {
  return [];
}

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const person = await getPersonBySlug(slug);

  if (!person) {
    return buildMetadata({
      title: "Person Not Found",
      description: "This person could not be found.",
      path: `/people/${slug}`,
    });
  }

  const appearanceCount = person._count.guestAppearances;
  const shouldNoIndex = !isIndexablePerson({
    slug: person.slug,
    displayName: person.displayName,
    personType: person.personType,
    appearanceCount,
  });
  const typeLabel =
    person.personType === "host" ? "host" :
    person.personType === "recurring" ? "recurring figure" : "guest";
  const description = personMetaDescription({
    name: person.displayName,
    typeLabel,
    appearanceCount,
    bio: person.shortBio,
  });

  return {
    ...buildMetadata({
      title: personMetaTitle(person.displayName, appearanceCount),
      description,
      path: `/people/${person.slug}`,
      image: person.avatarUrl ?? null,
    }),
    ...(shouldNoIndex ? { robots: { index: false, follow: true } } : {}),
  };
}

export default async function PersonDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const person = await getPersonBySlug(slug);

  if (!person) notFound();

  // Guests and unknowns without a proper profile → compiled "the rest" entry
  const isProfiled = Boolean(person.loreSummary) || Boolean(person.shortBio);
  if (!isProfiled && (person.personType === "guest" || person.personType === "mentioned")) {
    redirect("/people/the-rest");
  }

  const allEpisodes = [
    ...person.guestAppearances.map((g) => g.episode),
    ...person.mentions.map((m) => m.episode),
  ];

  // Deduplicate by id and sort newest first
  const uniqueEpisodes = Array.from(
    new Map(allEpisodes.map((e) => [e.id, e])).values()
  ).sort((a, b) => (b.airDate?.getTime() ?? 0) - (a.airDate?.getTime() ?? 0));

  const coAppearances = person._count.guestAppearances >= 2
    ? await getCoAppearances(person.id, 6).catch(() => [])
    : [];

  const relationshipDossier = await getRelationshipDossier(person.id);

  // Every appearance/mention air date (dates only) so era presence and the
  // appearance total reflect the whole archive, not the capped page above.
  const allAppearanceDates = await getPersonEpisodeDates(person.id);
  const totalAppearances = allAppearanceDates.length;

  // Archetype evolution — query guest appearance episodes with decodeData (not null)
  const archetypeEpisodes = person._count.guestAppearances > 0
    ? await prisma.episode.findMany({
        where: {
          guests: { some: { personId: person.id } },
          NOT: { decodeData: { equals: Prisma.AnyNull } },
        },
        select: {
          slug: true,
          title: true,
          episodeNumber: true,
          airDate: true,
          decodeData: true,
        },
        orderBy: { airDate: "asc" },
        take: 30,
      }).catch(() => [])
    : [];

  type ArchetypeEntry = {
    episodeSlug: string;
    episodeTitle: string;
    episodeNumber: number | null;
    airDate: Date | null;
    archetype: string;
    supporting: string;
  };

  const archetypeEntries: ArchetypeEntry[] = archetypeEpisodes.flatMap((ep) => {
    const data = ep.decodeData as Record<string, unknown> | null;
    if (!data) return [];
    const archetypes = data.archetypes as Array<{ speaker: string; archetype: string; supporting: string }> | undefined;
    if (!archetypes) return [];

    // Match by name similarity — person.displayName or altNames
    const names = [person.displayName, ...person.altNames].map((n) => n.toLowerCase());
    const match = archetypes.find((a) =>
      names.some((n) => a.speaker.toLowerCase().includes(n) || n.includes(a.speaker.toLowerCase()))
    );
    if (!match) return [];

    return [{
      episodeSlug: ep.slug,
      episodeTitle: ep.title,
      episodeNumber: ep.episodeNumber,
      airDate: ep.airDate,
      archetype: match.archetype,
      supporting: match.supporting,
    }];
  });

  // Psychenomicon entity cross-link — soft join via personSlug
  const psychenomiconEntity = await prisma.psychenomiconEntity.findFirst({
    where: { personSlug: slug },
    select: { slug: true, name: true, primaryArchetype: true, status: true, radarData: true, behaviorPatterns: true },
  }).catch(() => null);

  // External media (videos + wiki) — only loaded for people who have it
  const personMediaRaw = await prisma.personMedia.findMany({
    where: { personSlug: slug },
    orderBy: { publishedAt: "desc" },
    select: {
      id: true,
      source: true,
      sourceId: true,
      sourceUrl: true,
      title: true,
      description: true,
      thumbnailUrl: true,
      publishedAt: true,
      durationStr: true,
      viewCount: true,
      rawContent: true,
      channelHandle: true,
    },
  }).catch(() => []);

  // Serialize Date → string before crossing the server/client boundary
  const personMediaSerialized: PersonMediaItem[] = personMediaRaw.map((m) => ({
    ...m,
    publishedAt: m.publishedAt ? m.publishedAt.toISOString() : null,
  }));
  const personMediaVideos = personMediaSerialized.filter((m) => m.source === "youtube");
  const personMediaWiki = personMediaSerialized.find((m) => m.source === "wiki") ?? null;
  const hasPersonMedia = personMediaRaw.length > 0;

  // Era presence — bucket every appearance date by era (dates fetched separately
  // so the chart covers the full archive, not just the rendered page).
  const eraPresence = ERAS.map((era) => {
    const count = allAppearanceDates.filter(
      (d) => d !== null && getEraForEpisode(d)?.id === era.id
    ).length;
    return { era, count };
  }).filter((e) => e.count > 0);
  const maxEraCount = Math.max(...eraPresence.map((e) => e.count), 1);

  // Archetype atlas slug for backlink
  const atlasArchetypeSlug = psychenomiconEntity?.primaryArchetype
    ? archetypeToSlug(splitArchetypes(psychenomiconEntity.primaryArchetype)[0])
    : null;

  // Episodes grouped by era for the appearances section
  type EpisodeCard = (typeof uniqueEpisodes)[number];
  type EraGroup = { eraId: string; eraLabel: string; episodes: EpisodeCard[] };
  const episodesByEra: EraGroup[] = [];
  const unclassified: EpisodeCard[] = [];
  for (const ep of uniqueEpisodes) {
    const era = ep.airDate ? getEraForEpisode(ep.airDate) : null;
    if (era) {
      let group = episodesByEra.find((g) => g.eraId === era.id);
      if (!group) {
        group = { eraId: era.id, eraLabel: era.label, episodes: [] };
        episodesByEra.push(group);
      }
      group.episodes.push(ep);
    } else {
      unclassified.push(ep);
    }
  }
  // Sort era groups in reverse chronological order (newest era first, matching uniqueEpisodes sort)
  const ERA_ORDER = ERAS.map((e) => e.id);
  episodesByEra.sort((a, b) => ERA_ORDER.indexOf(b.eraId) - ERA_ORDER.indexOf(a.eraId));

  const typeLabel = PERSON_TYPE_LABELS[person.personType] ?? person.personType;
  const typeVariant = PERSON_TYPE_VARIANTS[person.personType] ?? "muted";

  const glanceItems = [
    { label: typeLabel },
    ...(totalAppearances > 0
      ? [{ label: `${totalAppearances} appearance${totalAppearances !== 1 ? "s" : ""}` }]
      : []),
    ...(person._count.quotes > 0
      ? [{ label: `${person._count.quotes} quote${person._count.quotes !== 1 ? "s" : ""}` }]
      : []),
    ...(person.firstAppearanceEpisode?.airDate
      ? [{ label: `First seen ${formatDate(person.firstAppearanceEpisode.airDate)}` }]
      : []),
    ...(person._count.topics > 0
      ? [{ label: `${person._count.topics} topic${person._count.topics !== 1 ? "s" : ""}` }]
      : []),
  ];

  return (
    <>
      <EntityHero
        title={person.displayName}
        subtitle={person.shortBio ?? undefined}
        avatarUrl={person.avatarUrl}
        fallbackAvatar={
          <PersonSigil
            slug={person.slug}
            name={person.displayName}
            personType={person.personType}
            size={80}
            decorative
            className="h-14 w-14 sm:h-20 sm:w-20 rounded-full border-2 border-accent-gold/40"
          />
        }
        badges={[{ label: typeLabel, variant: typeVariant }]}
      />
      <Breadcrumbs items={[
        { label: "Home", href: "/" },
        { label: "People", href: "/people" },
        { label: person.displayName },
      ]} />
      <EntityGlanceBar items={glanceItems} />
      <div className="mx-auto max-w-7xl px-5 py-8">
        <ArchiveNotice
          entityType="person"
          className="mb-6"
        />
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            {/* Codex profile — AI-generated character entry */}
            {person.loreSummary ? (
              <LoreSummaryCard loreSummary={person.loreSummary} appearanceCount={totalAppearances} />
            ) : person._count.guestAppearances >= 2 && (
              <div className="border-t-3 border-ink">
                <div className="flex items-center justify-between py-3">
                  <h2 className="text-[34px]">Codex entry</h2>
                </div>
                <p className="pb-2 text-lg text-ink-2">No profile written yet. It appears once enough of their episodes are analyzed.</p>
              </div>
            )}

            {/* Archetype Evolution */}
            {archetypeEntries.length > 0 && (
              <SectionCard headingLevel={2} title="Archetype Evolution">
                <ArchetypeTimeline
                  entries={archetypeEntries}
                  personName={person.displayName}
                />
              </SectionCard>
            )}

            {/* Appearances */}
            <SectionCard headingLevel={2} title={`Appearances (${totalAppearances})`}>
              {uniqueEpisodes.length > 0 ? (
                <div className="space-y-6">
                  {totalAppearances > uniqueEpisodes.length && (
                    <p className="font-mono text-[12px] text-text-muted">
                      Showing the {uniqueEpisodes.length} most recent of {totalAppearances}.{" "}
                      <Link href={`/episodes?person=${person.slug}`} className="underline hover:text-accent-gold-text">
                        Browse all appearances
                      </Link>
                    </p>
                  )}
                  {episodesByEra.map((group) => (
                    <div key={group.eraId}>
                      <Link
                        href={`/eras/${group.eraId}`}
                        className="group mb-2 flex items-baseline gap-3 text-lg"
                      >
                        <span className="font-bold underline underline-offset-4 group-hover:text-evidence">{group.eraLabel}</span>
                        <span className="text-ink-2">
                          {group.episodes.length} episode{group.episodes.length !== 1 ? "s" : ""}
                        </span>
                      </Link>
                      <div className="grid gap-3">
                        {group.episodes.map((ep) => (
                          <EpisodeListItem headingLevel={3}
                            key={ep.id}
                            slug={ep.slug}
                            title={ep.title}
                            episodeNumber={ep.episodeNumber}
                            airDate={ep.airDate}
                            summaryShort={ep.summaryShort}
                            thumbnailUrl={fixThumbnailUrl(ep.thumbnailUrl)}
                          />
                        ))}
                      </div>
                    </div>
                  ))}
                  {unclassified.length > 0 && (
                    <div>
                      <p className="mb-3 font-mono text-[12px] uppercase text-text-muted">
                        Unclassified
                      </p>
                      <div className="grid gap-3">
                        {unclassified.map((ep) => (
                          <EpisodeListItem headingLevel={3}
                            key={ep.id}
                            slug={ep.slug}
                            title={ep.title}
                            episodeNumber={ep.episodeNumber}
                            airDate={ep.airDate}
                            summaryShort={ep.summaryShort}
                            thumbnailUrl={fixThumbnailUrl(ep.thumbnailUrl)}
                          />
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-xs text-text-muted">No appearances recorded</p>
              )}
            </SectionCard>

            {/* Quotes */}
            {person.quotes.length > 0 && (
              <SectionCard headingLevel={2} title={`Quotes (${person._count.quotes})`}>
                <div className="space-y-4">
                  {person._count.quotes > person.quotes.length && (
                    <p className="font-mono text-[12px] text-text-muted">
                      Showing {person.quotes.length} of {person._count.quotes}.{" "}
                      <Link href={`/quotes?speaker=${person.slug}`} className="underline hover:text-accent-crimson">
                        Browse all quotes
                      </Link>
                    </p>
                  )}
                  {person.quotes.map((q) => (
                    <QuoteHighlightCard
                      key={q.id}
                      id={q.id}
                      text={q.text}
                      speakerName={person.displayName}
                      speakerAvatarUrl={person.avatarUrl}
                      speakerSlug={person.slug}
                      speakerType={person.personType}
                      timestampSeconds={q.timestampSeconds}
                    />
                  ))}
                </div>
              </SectionCard>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {cardsForPerson(person.slug).map((c) => (
              <Link key={c.slug} href="/cards" className="group block overflow-hidden rounded-[20px] bg-press-pale text-press-ink">
                <Image src={cardArtUrl(c.slug)} alt="" width={800} height={800} sizes="(max-width: 1024px) 100vw, 400px" className="aspect-square w-full object-cover" />
                <div className="space-y-1 p-5">
                  <p className="text-[15px] font-semibold">Trading card</p>
                  <h2 className="text-[34px] leading-none group-hover:underline group-hover:decoration-2 group-hover:underline-offset-4">{c.title}</h2>
                  <p className="text-[17px]">{c.subtitle}</p>
                  <p className="pt-1 text-[17px] italic">{c.flavourText}</p>
                </div>
              </Link>
            ))}
            <EntityStatsPanel
              stats={[
                { label: "Appearances", value: person._count.guestAppearances },
                { label: "Mentions", value: person._count.mentions },
                { label: "Quotes", value: person._count.quotes },
                { label: "Topics", value: person._count.topics },
                { label: "Lore Links", value: person._count.loreConnections },
              ]}
            />

            {/* Era Presence */}
            {eraPresence.length > 0 && (
              <SectionCard headingLevel={2} title="By era">
                <ul className="space-y-3">
                  {eraPresence.map(({ era, count }) => (
                    <li key={era.id}>
                      <Link href={`/eras/${era.id}`} className="group block">
                        <span className="flex justify-between text-[17px]">
                          <span className="font-semibold group-hover:text-evidence">{era.label}</span>
                          <span className="tabular-nums">{count}</span>
                        </span>
                        <span className="mt-1 block h-3 bg-elevated">
                          <span className="block h-full bg-press-blue" style={{ width: `${Math.round((count / maxEraCount) * 100)}%` }} />
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </SectionCard>
            )}

            {/* Psychenomicon archetype intelligence card */}
            {psychenomiconEntity && (
              <ArchetypeCard
                entitySlug={psychenomiconEntity.slug}
                primaryArchetype={psychenomiconEntity.primaryArchetype}
                status={psychenomiconEntity.status}
                radarData={psychenomiconEntity.radarData}
                behaviorPatterns={psychenomiconEntity.behaviorPatterns}
                archetypeAtlasSlug={atlasArchetypeSlug}
              />
            )}

            <RelationshipDossier entries={relationshipDossier} personName={person.displayName} personSlug={person.slug} />

            {coAppearances.length > 0 && (
              <SectionCard headingLevel={2} title="Frequently Appears With">
                <div className="grid grid-cols-3 gap-3">
                  {coAppearances.map((coGuest) => (
                    <Link
                      key={coGuest.id}
                      href={`/people/${coGuest.slug}`}
                      className="group flex flex-col items-center gap-1.5"
                    >
                      {coGuest.avatarUrl ? (
                        <Image
                          src={coGuest.avatarUrl}
                          alt=""
                          width={40}
                          height={40}
                          className="h-10 w-10 rounded-full object-cover border border-border group-hover:border-accent-gold/50 transition-colors"
                        />
                      ) : (
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-accent-gold/15 font-mono text-sm font-bold text-accent-gold-text border border-border group-hover:border-accent-gold/50 transition-colors">
                          {coGuest.displayName[0]?.toUpperCase() ?? "?"}
                        </div>
                      )}
                      <span className="font-mono text-[12px] text-text-muted group-hover:text-accent-gold-text transition-colors line-clamp-1">
                        {coGuest.displayName}
                      </span>
                      <span className="font-mono text-[12px] text-text-muted">
                        {coGuest.sharedEpisodes} shared
                      </span>
                    </Link>
                  ))}
                </div>
                <Link
                  href={`/graph/path?from=${person.slug}`}
                  className="press-btn press-btn-sm border-2 border-ink text-ink hover:bg-press-pale mt-4 w-full"
                >
                  Find a path to anyone
                </Link>
              </SectionCard>
            )}

            <ShareButtons
              url={`/people/${person.slug}`}
              title={person.displayName}
              type="person"
            />

            <SectionCard headingLevel={2} title="Dossier">
              <MetaRow
                label="Type"
                value={<StatusBadge label={typeLabel} variant={typeVariant} />}
              />
              {person.firstAppearanceEpisode && (
                <MetaRow
                  label="First Seen"
                  value={formatDate(person.firstAppearanceEpisode.airDate)}
                />
              )}
              {person.altNames.length > 0 && (
                <MetaRow label="Also Known As" value={person.altNames.join(", ")} />
              )}
            </SectionCard>

            {/* External Links — hardcoded list merged with DB-backed YouTube channel */}
            {(() => {
              const staticLinks = getExternalLinks(person.slug);
              // Merge DB youtubeChannelUrl in — deduplicated against the static list
              const ytDbUrl = person.youtubeChannelUrl;
              const allLinks = ytDbUrl && !staticLinks.some((l) => l.url === ytDbUrl)
                ? [{ label: "YouTube Channel", url: ytDbUrl, icon: "▶" as const }, ...staticLinks]
                : staticLinks;

              if (allLinks.length === 0) return null;

              return (
                <SectionCard headingLevel={2} title="External Links">
                  <ul>
                    {allLinks.map((link) => (
                      <li key={link.url} className="border-b border-line-strong">
                        <a href={link.url} target="_blank" rel="noopener noreferrer" className="press-link flex min-h-12 items-center text-lg font-semibold">
                          {link.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </SectionCard>
              );
            })()}

            {person.topics.length > 0 && (
            <SectionCard>
              <EntityChipList
                title="Topics"
                entities={person.topics.map((t) => ({
                  label: t.topic.title,
                  slug: t.topic.slug,
                  type: "topic",
                }))}
              />
            </SectionCard>
            )}

            {person.loreConnections.length > 0 && (
            <SectionCard>
              <EntityChipList
                title="Lore Connections"
                entities={person.loreConnections.map((l) => ({
                  label: l.loreEntry.title,
                  slug: l.loreEntry.slug,
                  type: "lore",
                }))}
              />
            </SectionCard>
            )}

            {/* Semantic cross-reference — moments across the archive about this person */}
            <Suspense fallback={null}>
              <PersonCrossRef
                personName={person.displayName}
                shortBio={person.shortBio ?? undefined}
              />
            </Suspense>

          {/* External content section */}
          {hasPersonMedia && (
            <PersonMediaSection
              personName={person.displayName}
              videos={personMediaVideos}
              wiki={personMediaWiki}
            />
          )}
          </div>
        </div>

        <SuggestCorrection
          entityType="person"
          entityTitle={person.displayName}
          className="mt-8"
        />
      </div>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdScript({
            "@context": "https://schema.org",
            "@type": "Person",
            name: person.displayName,
            ...(person.shortBio ? { description: person.shortBio } : {}),
            ...(person.avatarUrl ? { image: person.avatarUrl } : {}),
            url: `https://cultcodex.me/people/${person.slug}`,
            ...(person.youtubeChannelUrl ? { sameAs: person.youtubeChannelUrl } : {}),
            ...(person.firstAppearanceEpisode?.airDate
              ? { firstAppearance: person.firstAppearanceEpisode.airDate.toISOString().slice(0, 10) }
              : {}),
            numberOfAppearances: totalAppearances,
            // Topics this person discusses — knowledge-graph edges
            ...(person.topics.length > 0
              ? {
                  knowsAbout: person.topics.slice(0, 8).map((t) => ({
                    "@type": "DefinedTerm",
                    name: t.topic.title,
                    url: `https://cultcodex.me/topics/${t.topic.slug}`,
                  })),
                }
              : {}),
          }),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdScript(
            breadcrumbListJsonLd([
              { name: "CultCodex", url: "https://cultcodex.me" },
              { name: "Voices", url: "https://cultcodex.me/people" },
              { name: person.displayName, url: `https://cultcodex.me/people/${person.slug}` },
            ])
          ),
        }}
      />
    </>
  );
}
