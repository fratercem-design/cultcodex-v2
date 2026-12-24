import { PageHero } from "@/components/ui/page-hero";
import { SECTION_CARDS } from "@/lib/card-art";
import { SectionCard } from "@/components/ui/section-card";
import { getCounts } from "@/lib/queries/stats";
import {
  getMostQuotedPeople,
  getTopTopicsByEpisodes,
  getCanonBreakdown,
  getBroadcastCalendar,
  getTopGuestsByAppearances,
  getTopicMonthlyTrend,
} from "@/lib/queries/analytics";
import { BroadcastCalendar } from "@/components/stats/broadcast-calendar";
import { TopicPulseChart } from "@/components/stats/topic-pulse-chart";
import { BarList } from "@/components/stats/bar-list";

export const revalidate = 3600;

export const metadata = {
  title: "Archive Stats — CultCodex",
  description: "The Cult of Psyche archive by the numbers",
  alternates: { canonical: "/stats" },
};

const CANON_LABELS: Record<string, string> = {
  canonical: "Canonical",
  speculative: "Speculative",
  community_myth: "Community Myth",
};

export default async function StatsPage() {
  const [stats, quotedPeople, topTopics, canonBreakdown, calendarData, topGuests, topicTrend] = await Promise.all([
    getCounts().catch(() => ({ episodes: 0, segments: 0, people: 0, topics: 0, lore: 0, quotes: 0, totalHours: 0, transcribedEpisodes: 0, transcribedPct: 0 })),
    getMostQuotedPeople(10).catch(() => []),
    getTopTopicsByEpisodes(15).catch(() => []),
    getCanonBreakdown().catch(() => []),
    getBroadcastCalendar().catch(() => ({}) as Record<string, number>),
    getTopGuestsByAppearances(20).catch(() => []),
    getTopicMonthlyTrend(6).catch(() => ({ months: [], topics: [] })),
  ]);

  const statCards = [
    { label: "Episodes", value: stats.episodes },
    { label: "People", value: stats.people },
    { label: "Lore Entries", value: stats.lore },
    { label: "Quotes", value: stats.quotes },
    { label: "Transcript Segments", value: stats.segments },
    { label: "Hours of Content", value: stats.totalHours },
  ];

  return (
    <div>
      <PageHero cards={SECTION_CARDS.constellation} tone="archive"
        title="Archive stats"
        subtitle="The Cult of Psyche by the numbers"
    />

      <div className="mx-auto max-w-7xl px-5 py-8 space-y-10">
        {/* Stats Grid */}
        <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
          {statCards.map((card) => (
            <div
              key={card.label}
              className="border-t-2 border-ink pt-4 pb-5"
            >
              <div className="font-mono text-3xl font-bold text-accent-gold">
                {card.value.toLocaleString("en-US")}
              </div>
              <div className="font-mono text-[12px] text-text-muted uppercase mt-1">
                {card.label}
              </div>
            </div>
          ))}
        </div>

        <div className="grid gap-x-12 gap-y-10 lg:grid-cols-2">
          <SectionCard title="Most quoted">
            <BarList
              rows={quotedPeople.map((p) => ({ href: `/people/${p.slug}`, label: p.displayName, count: p.count }))}
              empty="No quotes in the archive yet."
            />
          </SectionCard>
          <SectionCard title="Guests by appearances">
            <BarList
              rows={topGuests.map((g) => ({ href: `/people/${g.slug}`, label: g.displayName, count: g.count }))}
              empty="No appearances recorded yet."
            />
          </SectionCard>
          <SectionCard title="Topics by episode count">
            <BarList
              rows={topTopics.map((t) => ({ href: `/topics/${t.slug}`, label: t.title, count: t.count }))}
              empty="No topics in the archive yet."
            />
          </SectionCard>
          <SectionCard title="Lore by canon status">
            <BarList
              rows={canonBreakdown.map((c) => ({ label: CANON_LABELS[c.status] ?? c.status, count: c.count }))}
              empty="No lore entries in the archive yet."
            />
          </SectionCard>
        </div>

        {/* Broadcast Calendar Heatmap */}
        <SectionCard title="Broadcast calendar">
          <div className="pt-2">
            <p className="font-mono text-[12px] text-text-muted mb-4">
              Streams per day since October 2024 — darker = more transmissions
            </p>
            <BroadcastCalendar data={calendarData} />
          </div>
        </SectionCard>

        {/* Topic Pulse */}
        <SectionCard title="Topics month by month">
          <div className="pt-2">
            <p className="font-mono text-[12px] text-text-muted mb-4">
              Top topics by episode count, month by month
            </p>
            <TopicPulseChart months={topicTrend.months} topics={topicTrend.topics} />
          </div>
        </SectionCard>

      </div>
    </div>
  );
}
