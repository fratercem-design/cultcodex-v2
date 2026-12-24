import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { PageHero } from "@/components/ui/page-hero";
import { SECTION_CARDS } from "@/lib/card-art";
import { getPersonBySlug, getCoAppearances } from "@/lib/queries/people";
import { getCurrentUser } from "@/lib/auth";
import { isSubscribed } from "@/lib/subscription";
import { formatDate } from "@/lib/format/date";
import { cleanTitle } from "@/lib/format/text";
import { buildMetadata, articleJsonLd, jsonLdScript } from "@/lib/seo";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const person = await getPersonBySlug(slug).catch(() => null);
  return buildMetadata({
    title: person ? `${person.displayName} — Guest Intelligence Report` : "Report Not Found",
    description: person
      ? `Behavioral intelligence report on ${person.displayName}: appearances, recurring patterns, key quotes, and frequent collaborators across the Cult of Psyche archive.`
      : "This report does not exist.",
    path: `/reports/${slug}`,
  });
}

function LockedCard({ label }: { label: string }) {
  return (
    <div className="border-t-2 border-ink pt-4 pb-5 space-y-2">
      <p className="text-3xl text-text-muted" aria-hidden="true">🔒</p>
      <p className="font-mono text-[12px] text-text-muted">{label}</p>
      <Link href="/premium" className="inline-block font-mono text-[12px] text-accent-gold-text underline underline-offset-4">
        Read with Initiate+
      </Link>
    </div>
  );
}

export default async function GuestReportPage({ params }: Props) {
  const { slug } = await params;
  const person = await getPersonBySlug(slug).catch(() => null);
  if (!person) notFound();

  const user = await getCurrentUser();
  const hasAccess = user
    ? user.role === "admin" || (await isSubscribed(user.id).catch(() => false))
    : false;

  const appearances = person.guestAppearances ?? [];
  const dated = appearances
    .map((a) => a.episode)
    .filter((e): e is NonNullable<typeof e> => Boolean(e?.airDate));
  const latest = dated[0]?.airDate ?? null;
  const earliest = person.firstAppearanceEpisode?.airDate ?? dated[dated.length - 1]?.airDate ?? null;
  const totalAppearances = person._count.guestAppearances;
  const topics = (person.topics ?? []).slice(0, 10);
  const quotes = (person.quotes ?? []).filter((q) => q.text && q.text.length > 30).slice(0, 5);

  const coStars = hasAccess ? await getCoAppearances(person.id, 6).catch(() => []) : [];

  const spanLabel =
    earliest && latest
      ? `${formatDate(earliest)} → ${formatDate(latest)}`
      : "—";

  return (
    <>
      <PageHero cards={SECTION_CARDS.transmissions} tone="archive"
        title={person.displayName}
        subtitle="Guest Intelligence Report"
      />

      <div className="mx-auto max-w-7xl px-5 py-12 space-y-12 *:max-w-3xl">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="font-mono text-[12px] uppercase text-text-muted">
          <Link href="/reports" className="hover:text-accent-gold-text transition-colors">Codex Reports</Link>
          <span className="mx-2">/</span>
          <span className="text-accent-cyan">{person.displayName}</span>
        </nav>

        {/* Subject header + always-visible stats */}
        <section className="border-t-2 border-ink pt-4 pb-5 flex flex-col sm:flex-row items-center gap-5">
          {person.avatarUrl ? (
            <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-full border-2 border-accent-cyan/30">
              <Image src={person.avatarUrl} alt={person.displayName} fill className="object-cover" sizes="80px" />
            </div>
          ) : (
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full border-2 border-accent-cyan/30 bg-elevated font-display text-2xl text-text-muted">
              {person.displayName.charAt(0).toUpperCase()}
            </div>
          )}
          <div className="grid grid-cols-3 gap-4 flex-1 sm:text-left">
            <div>
              <p className="font-display text-2xl font-bold text-accent-gold">{totalAppearances}</p>
              <p className="font-mono text-[12px] uppercase text-text-muted">Appearances</p>
            </div>
            <div className="col-span-2">
              <p className="font-mono text-sm text-text-primary">{spanLabel}</p>
              <p className="font-mono text-[12px] uppercase text-text-muted">Active span</p>
            </div>
          </div>
        </section>

        {/* Gate notice for non-members */}
        {!hasAccess && (
          <section className="rounded-[20px] bg-press-pale p-6 sm:p-8 space-y-2">
            <p className="font-mono text-[12px] text-text-muted leading-relaxed max-w-md">
              The full behavioral report — key quotes, recurring patterns, and frequent collaborators —
              opens with Initiate+.
            </p>
            <Link href="/premium" className="press-btn press-btn-sm bg-press-ink text-white hover:bg-press-blue gap-2">
              Read the full report — $10/mo
            </Link>
          </section>
        )}

        {/* Recurring signals */}
        <section className="space-y-3">
          <p className="text-xl font-bold text-ink">Recurring signals</p>
{hasAccess ? (
            topics.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {topics.map((t) => (
                  <Link
                    key={t.topic.slug}
                    href={`/topics/${t.topic.slug}`}
                    className="press-btn press-btn-sm border-2 border-ink text-ink hover:bg-press-pale"
                  >
                    {t.topic.title}
                  </Link>
                ))}
              </div>
            ) : (
              <p className="font-mono text-xs text-text-muted italic">No signals tagged for this figure yet.</p>
            )
          ) : (
            <LockedCard label="Recurring themes and signals tied to this figure." />
          )}
        </section>

        {/* Key quotes */}
        <section className="space-y-3">
          <p className="text-xl font-bold text-ink">On the record</p>
{hasAccess ? (
            quotes.length > 0 ? (
              <div className="space-y-3">
                {quotes.map((q) => (
                  <blockquote key={q.id} className="border-t-2 border-ink pt-4 pb-5 font-serif text-[15px] text-text-primary leading-relaxed">
                    &ldquo;{q.text}&rdquo;
                  </blockquote>
                ))}
              </div>
            ) : (
              <p className="font-mono text-xs text-text-muted italic">No quotes captured yet.</p>
            )
          ) : (
            <LockedCard label="Key quotes and on-the-record moments." />
          )}
        </section>

        {/* Frequent collaborators */}
        <section className="space-y-3">
          <p className="text-xl font-bold text-ink">Frequent collaborators</p>
{hasAccess ? (
            coStars.length > 0 ? (
              <div className="grid gap-2 sm:grid-cols-2">
                {coStars.map((c) => (
                  <Link
                    key={c.slug}
                    href={`/reports/${c.slug}`}
                    className="border-b border-line-strong py-3 group flex items-center gap-3 transition-all"
                  >
                    {c.avatarUrl ? (
                      <div className="relative h-8 w-8 shrink-0 overflow-hidden rounded-full border border-border">
                        <Image src={c.avatarUrl} alt={c.displayName} fill className="object-cover" sizes="32px" />
                      </div>
                    ) : (
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border bg-elevated font-mono text-xs text-text-muted">
                        {c.displayName.charAt(0).toUpperCase()}
                      </div>
                    )}
                    <span className="min-w-0 flex-1 truncate font-mono text-xs text-text-primary group-hover:text-accent-violet-text transition-colors">{c.displayName}</span>
                    <span className="shrink-0 font-mono text-[12px] text-text-muted">{c.sharedEpisodes}×</span>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="font-mono text-xs text-text-muted italic">Not enough shared appearances to map collaborators.</p>
            )
          ) : (
            <LockedCard label="Who this figure appears with most — the collaboration map." />
          )}
        </section>

        {/* Appearances */}
        {hasAccess && dated.length > 0 && (
          <section className="space-y-3">
            <p className="text-xl font-bold text-ink">Appearance log</p>
          <div className="space-y-2">
              {dated.slice(0, 12).map((e) => (
                <Link
                  key={e.id}
                  href={`/episodes/${e.slug}`}
                  className="border-t-2 border-ink pt-4 pb-5 group flex items-center gap-3"
                >
                  {e.episodeNumber != null && (
                    <span className="shrink-0 font-mono text-[12px] font-bold text-accent-gold-text">EP.{String(e.episodeNumber).padStart(3, "0")}</span>
                  )}
                  <span className="min-w-0 flex-1 truncate text-sm text-text-primary group-hover:text-accent-gold-text transition-colors">{cleanTitle(e.title)}</span>
                  {e.airDate && <span className="shrink-0 font-mono text-[12px] text-text-muted">{formatDate(e.airDate)}</span>}
                </Link>
              ))}
            </div>
          </section>
        )}


        <section className="flex flex-wrap items-center gap-3">
          <Link href={`/people/${person.slug}`} className="font-mono text-[12px] text-text-muted hover:text-accent-gold-text transition-colors underline underline-offset-4">
            Full profile
          </Link>
          {hasAccess && (
            <Link href="/oracle" className="font-mono text-[12px] text-accent-violet-text hover:text-accent-violet-text/80 transition-colors underline underline-offset-4">
              Ask the Oracle about {person.displayName}
            </Link>
          )}
        </section>
      </div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdScript(
            articleJsonLd({
              title: `${person.displayName} — Guest Intelligence Report`,
              description: `Behavioral intelligence report on ${person.displayName}: appearances, recurring patterns, key quotes, and frequent collaborators across the Cult of Psyche archive.`,
              slug: person.slug,
              path: `/reports/${person.slug}`,
              datePublished: earliest,
              dateModified: latest,
              image: person.avatarUrl ?? null,
            })
          ),
        }}
      />
    </>
  );
}
