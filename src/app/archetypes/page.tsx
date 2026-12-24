import type { Metadata } from "next";
import Link from "next/link";
import { ARCHETYPES } from "@/lib/archetypes";
import { PageHero } from "@/components/ui/page-hero";
import { SECTION_CARDS } from "@/lib/card-art";
import { getCounts, fmtEpisodeCount } from "@/lib/queries/stats";

export const metadata: Metadata = {
  alternates: { canonical: "/archetypes" },
  title: "The Eight Cult of Psyche Archetypes — CultCodex",
  description:
    "Eight recurring patterns the Oracle has identified across the archive. Which one are you?",
};

export default async function ArchetypesPage() {
  const counts = await getCounts().catch(() => null);

  return (
    <div className="min-h-screen bg-void">
      <PageHero cards={SECTION_CARDS.lore} tone="myth"
        title="Archetypes"
        subtitle={`Eight patterns the Oracle has identified across ${fmtEpisodeCount(counts?.episodes ?? 0)} transmissions`}
      />

      <div className="mx-auto max-w-7xl px-5 py-12">
        <p className="mb-12 max-w-2xl font-serif text-sm italic leading-relaxed text-text-muted">
          These are not personality types. They are the eight recurring configurations of attention
          that the archive has witnessed — the shapes that consciousness takes when it chooses to
          stay and look closely at the same thing for years.
        </p>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {ARCHETYPES.map((archetype) => (
            <Link
              key={archetype.slug}
              href={`/archetypes/${archetype.slug}`}
              className="border-t-2 border-ink pt-4 pb-5 group relative flex flex-col"
              style={{
                "--archetype-color": archetype.color,
              } as React.CSSProperties}
            >
              {/* Subtle color accent on hover */}
              <div
                className="pointer-events-none absolute inset-0 rounded-xl opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                style={{
                  background: `radial-gradient(ellipse 80% 60% at 50% 0%, ${archetype.color}12 0%, transparent 70%)`,
                }}
                aria-hidden="true"
              />

              <div className="relative">
                {/* Glyph */}
                <div
                  className="mb-4 text-4xl leading-none transition-transform duration-300"
                  style={{ color: archetype.color }}
                >
                  {archetype.glyph}
                </div>

                {/* Name */}
                <h2 className="mb-1 font-display text-[34px] font-bold text-ink">
                  {archetype.name}
                </h2>

                {/* Summary */}
                <p className="font-serif text-xs italic leading-relaxed text-text-muted line-clamp-3">
                  {archetype.summary}
                </p>

                {/* Arrow */}
                <div
                  className="mt-4 font-mono text-[12px] text-ink opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                >
                  Explore ↗
                </div>
              </div>
            </Link>
          ))}
        </div>

        <p className="text-xl font-bold text-ink">Eight patterns</p>
</div>
    </div>
  );
}
