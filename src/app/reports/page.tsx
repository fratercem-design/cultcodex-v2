export const dynamic = "force-dynamic";

import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { PageHero } from "@/components/ui/page-hero";
import { SECTION_CARDS } from "@/lib/card-art";
import { CodexSigil } from "@/components/graphics/codex-sigil";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { isSubscribed } from "@/lib/subscription";
import { buildMetadata } from "@/lib/seo";
import { curateReportPeople, PINNED_REPORT_PEOPLE } from "@/lib/content-hygiene";

export const revalidate = 600;

export const metadata: Metadata = buildMetadata({
  title: "Codex Reports — Intelligence on Demand",
  description:
    "Guest Intelligence Reports and Codex Reports: AI-synthesized behavioral profiles, conflict maps, and pattern analyses drawn from the full Cult of Psyche archive. An Initiate+ feature.",
  path: "/reports",
});

const CODEX_REPORTS = [
  {
    glyph: "◉",
    title: "The Pattern Report",
    cadence: "Monthly",
    body: "What repeated across the archive this month — the recurring dynamics, the dominant signals, the behavioral structures that kept resurfacing.",
    accent: "gold" as const,
  },
  {
    glyph: "⚔",
    title: "The Conflict Report",
    cadence: "On major events",
    body: "A full reconstruction of a saga: who escalated, who de-escalated, the receipts, the turning points. Drama rendered as intelligence — timelines, not takes.",
    accent: "crimson" as const,
  },
  {
    glyph: "◈",
    title: "The Transmission Digest",
    cadence: "Weekly",
    body: "Everything that mattered in the week's streams, synthesized: the moments worth your time, the lore that dropped, the threads now worth watching.",
    accent: "cyan" as const,
  },
  {
    glyph: "▲",
    title: "The Relationship Report",
    cadence: "Quarterly",
    body: "How the power structure shifted — new alliances, broken ones, who moved toward the center and who drifted out. The social physics of the Psycheverse.",
    accent: "violet" as const,
  },
];

const ACCENT: Record<string, string> = {
  gold: "text-accent-gold-text", crimson: "text-accent-crimson-text", cyan: "text-accent-cyan", violet: "text-accent-violet-text",
};

export default async function ReportsPage() {
  const user = await getCurrentUser();
  const hasAccess = user
    ? user.role === "admin" || (await isSubscribed(user.id).catch(() => false))
    : false;

  type GuestRow = {
    slug: string;
    displayName: string;
    avatarUrl: string | null;
    _count: { guestAppearances: number };
  };
  const guestSelect = {
    slug: true,
    displayName: true,
    avatarUrl: true,
    _count: { select: { guestAppearances: true } },
  } as const;

  // Two fetches, then curate in-process (dedup + pin), because "who's listed"
  // is an editorial decision, not just a rank:
  //  - ranked candidates, over-fetched so parenthetical variants ("Psyche
  //    (Trix)") and junk names can be folded out without leaving the grid short
  //  - pinned people fetched by name IGNORING personType, so a pin always lands
  //    even if that figure is typed `mentioned` rather than `guest`/`recurring`
  const [ranked, pinnedRows] = await Promise.all([
    prisma.person
      .findMany({
        where: { personType: { in: ["guest", "host", "recurring"] } },
        select: guestSelect,
        orderBy: { guestAppearances: { _count: "desc" } },
        take: 40,
      })
      .catch(() => [] as GuestRow[]),
    prisma.person
      .findMany({
        where: {
          OR: PINNED_REPORT_PEOPLE.map((name) => ({
            displayName: { equals: name, mode: "insensitive" as const },
          })),
        },
        select: guestSelect,
      })
      .catch(() => [] as GuestRow[]),
  ]);

  const topGuests = curateReportPeople(ranked, pinnedRows, PINNED_REPORT_PEOPLE, 9);

  return (
    <>
      <PageHero cards={SECTION_CARDS.transmissions} tone="archive"
        title="Codex reports"
        subtitle="The archive, synthesized into intelligence."
      />

      <div className="mx-auto max-w-7xl px-5 py-12 space-y-16">

        {/* Intro */}
        <section className="max-w-2xl space-y-4">
          <div className="flex justify-center text-accent-gold-text"><CodexSigil size={48} glow /></div>
          <p className="text-sm text-text-muted leading-relaxed">
            The archive holds {topGuests.length > 0 ? "thousands of hours" : "everything"} of raw
            material. <span className="text-text-primary font-semibold">Reports</span> turn it into
            something you can use — behavioral profiles, conflict maps, pattern analyses, synthesized
            by AI from the full corpus and cited back to the source.
          </p>
          {!hasAccess && (
            <p className="font-mono text-[12px] text-accent-gold-text">
              An Initiate+ feature · $10/mo
            </p>
          )}
        </section>

        {/* Guest Intelligence Reports */}
        <section className="space-y-5">
          <div className="space-y-1">
            <h2 className="font-display text-[34px] font-bold">Every recurring figure has a signature.</h2>
            <p className="font-mono text-[12px] text-text-muted max-w-xl leading-relaxed">
              A behavioral dossier, not a bio: tactics, escalation triggers, alliances, and how they
              act under pressure, traced across every appearance.
            </p>
          </div>

          {topGuests.length > 0 && (
            <div className="grid gap-3 sm:grid-cols-3">
              {topGuests.map((g) => {
                const card = (
                  <div className="border-t-2 border-ink pt-4 pb-5 group relative h-full">
                    <div className="flex items-center gap-3">
                      {g.avatarUrl ? (
                        <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full border border-border">
                          <Image src={g.avatarUrl} alt={g.displayName} fill className="object-cover" sizes="40px" />
                        </div>
                      ) : (
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border bg-elevated font-mono text-sm text-text-muted">
                          {g.displayName.charAt(0).toUpperCase()}
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="truncate font-mono text-xs font-bold text-text-primary">{g.displayName}</p>
                        <p className="font-mono text-[12px] uppercase text-text-muted">
                          {g._count.guestAppearances} appearance{g._count.guestAppearances === 1 ? "" : "s"}
                        </p>
                      </div>
                    </div>
                    <p className={`mt-3 font-mono text-[12px] uppercase tracking-widest ${hasAccess ? "text-accent-cyan" : "text-text-muted"}`}>
                      {hasAccess ? "Open report →" : "🔒 Initiate+"}
                    </p>
                  </div>
                );
                return (
                  <Link key={g.slug} href={`/reports/${g.slug}`} className="block h-full">{card}</Link>
                );
              })}
            </div>
          )}

          {!hasAccess && (
            <div className="rounded-[20px] bg-press-pale p-6 sm:p-8 space-y-3">
              <p className="font-mono text-[12px] text-text-muted max-w-md leading-relaxed">
                Full Guest Intelligence Reports — behavioral signatures, appearance histories, and
                pattern analysis — open with Initiate+.
              </p>
              <Link href="/premium" className="press-btn bg-press-ink text-white hover:bg-press-blue gap-2">
                Read the full reports — $10/mo
              </Link>
            </div>
          )}
        </section>


        {/* Codex Reports */}
        <section className="space-y-5">
          <div className="space-y-1">
            <h2 className="font-display text-[34px] font-bold">Standing intelligence on the archive.</h2>
            <p className="font-mono text-[12px] text-text-muted max-w-xl leading-relaxed">
              Recurring AI syntheses that watch the whole archive so you don&apos;t have to.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {CODEX_REPORTS.map((r) => (
              <div key={r.title} className="border-t-2 border-ink pt-4 pb-5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className={`text-lg ${ACCENT[r.accent]}`}>{r.glyph}</span>
                    <h3 className="font-display text-xl font-bold">{r.title}</h3>
                  </div>
                  <span className="font-mono text-[12px] uppercase text-text-muted">{r.cadence}</span>
                </div>
                <p className="font-mono text-[12px] text-text-muted leading-relaxed">{r.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* CTA */}
        {!hasAccess ? (
          <section className="rounded-[20px] bg-press-pale p-6 sm:p-8 space-y-4">
            <p className="font-mono text-[12px] uppercase text-accent-cyan">✦ &nbsp; intelligence on demand &nbsp; ✦</p>
            <h3 className="font-display text-2xl font-bold">Read the reports instead of scrubbing the VODs.</h3>
            <p className="font-mono text-[12px] text-text-muted max-w-sm leading-relaxed">
              Initiate+ opens Guest Intelligence Reports, the Oracle, Decode Mode, and the
              Psychenomicon — for $10/month.
            </p>
            <Link href="/premium" className="press-btn bg-press-ink text-white hover:bg-press-blue gap-2">
              Become Initiate+
            </Link>
          </section>
        ) : (
          <section className="rounded-[20px] bg-press-pale p-6 sm:p-8 space-y-3">
            <h3 className="font-display text-xl font-bold">Want a report run on demand?</h3>
            <p className="font-mono text-[12px] text-text-muted max-w-md leading-relaxed">
              Ask the Oracle for a behavioral profile, a conflict timeline, or a pattern analysis —
              it answers from the full archive with citations.
            </p>
            <Link href="/oracle" className="press-btn border-2 border-ink text-ink hover:bg-press-pale gap-2">
              Ask the Oracle
            </Link>
          </section>
        )}
      </div>
    </>
  );
}
