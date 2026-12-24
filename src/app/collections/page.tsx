
import Link from "next/link";
import { PageHero } from "@/components/ui/page-hero";
import { SECTION_CARDS } from "@/lib/card-art";
import { IconTarot, IconScroll, IconFlame, IconMicrophone, IconCrystalBall, IconMask, IconQuote, IconTransmission } from "@/components/graphics/codex-icons";
import { prisma } from "@/lib/db";
import { THEMED_COLLECTIONS } from "@/lib/collections/themed-collections";
import { CollectionIcon } from "@/components/collections/collection-icon";
import { accentFor } from "@/components/collections/collection-accents";
import type { Metadata } from "next";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Cult of Psyche Episode Collections — CultCodex",
  description: "Hand-picked sets of Cult of Psyche episodes, grouped by theme.",
  alternates: { canonical: "/collections" },
};

interface Collection {
  title: string;
  description: string;
  icon: React.ReactNode;
  color: string;
  borderColor: string;
  links: { label: string; href: string }[];
}

const COLLECTIONS: Collection[] = [
  {
    title: "Best of Tarot",
    description: "The most powerful and insightful tarot readings across all series. Psyche at their most mystical.",
    icon: <IconTarot size={28} />,
    color: "text-accent-gold-text",
    borderColor: "border-accent-gold/20",
    links: [
      { label: "Psyche Awakens Tarot", href: "/episodes?series=psyche-awakens-tarot" },
      { label: "All tarot episodes", href: "/search?q=tarot+reading&type=episodes" },
    ],
  },
  {
    title: "Mythology Deep Dives",
    description: "Explorations of ancient myths, gods, goddesses, and esoteric traditions from cultures around the world.",
    icon: <IconScroll size={28} />,
    color: "text-accent-cyan",
    borderColor: "border-accent-cyan/20",
    links: [
      { label: "Mythology & Lore series", href: "/episodes?series=mythology-and-lore" },
      { label: "Lore archive", href: "/lore" },
    ],
  },
  {
    title: "Funniest Panels",
    description: "The most chaotic, hilarious, and memorable live panel moments. Community mayhem at its finest.",
    icon: <IconMicrophone size={28} />,
    color: "text-accent-cyan",
    borderColor: "border-accent-cyan/20",
    links: [
      { label: "Open Panel episodes", href: "/episodes?series=open-panel" },
      { label: "Midnight Madness", href: "/episodes?series=midnight-madness" },
    ],
  },
  {
    title: "Cult Lore Essentials",
    description: "The foundational concepts, doctrines, and mythology of the Cult of Psyche universe.",
    icon: <IconScroll size={28} />,
    color: "text-accent-violet-text",
    borderColor: "border-purple-400/20",
    links: [
      { label: "Canonical lore", href: "/lore?canon=canonical" },
      { label: "All lore entries", href: "/lore" },
    ],
  },
  {
    title: "Astrology Sessions",
    description: "Zodiac deep dives, planetary analysis, birth chart readings, and celestial wisdom.",
    icon: <IconCrystalBall size={28} />,
    color: "text-yellow-400",
    borderColor: "border-yellow-400/20",
    links: [
      { label: "Astrology Deep Dives", href: "/episodes?series=astrology-deep-dives" },
      { label: "Search zodiac", href: "/search?q=zodiac&type=episodes" },
    ],
  },
  {
    title: "Scary Tales & Story Time",
    description: "Quantum Scary Tales, Uncle Wiggly, Baital Pachchisi, The Golden Ass, and other narrative series.",
    icon: <IconMask size={28} />,
    color: "text-orange-400",
    borderColor: "border-orange-400/20",
    links: [
      { label: "Quantum Scary Tales", href: "/episodes?series=quantum-scary-tales" },
      { label: "Uncle Wiggly", href: "/episodes?series=uncle-wiggly-stories" },
      { label: "Baital Pachchisi", href: "/episodes?series=baital-pachchisi-tales" },
      { label: "The Golden Ass", href: "/episodes?series=the-golden-ass" },
    ],
  },
  {
    title: "Troll Tribunal",
    description: "The legendary Troll Tribunal sessions — confrontations, judgments, and internet justice.",
    icon: <IconFlame size={28} />,
    color: "text-red-400",
    borderColor: "border-red-400/20",
    links: [
      { label: "Troll Tribunal series", href: "/episodes?series=troll-tribunal" },
      { label: "Trollopedia", href: "/episodes?series=trollopedia" },
    ],
  },
  {
    title: "Notable Quotes",
    description: "The most memorable, profound, and hilarious quotes from across the archive.",
    icon: <IconQuote size={28} />,
    color: "text-accent-gold-text",
    borderColor: "border-accent-gold/20",
    links: [
      { label: "Full quote archive", href: "/quotes" },
      { label: "Search quotes", href: "/search?type=quotes" },
    ],
  },
];

// Series slugs used by collections — fetch episode counts for these
const SERIES_SLUGS = [
  "psyche-awakens-tarot",
  "mythology-and-lore",
  "open-panel",
  "midnight-madness",
  "astrology-deep-dives",
  "quantum-scary-tales",
  "uncle-wiggly-stories",
  "baital-pachchisi-tales",
  "the-golden-ass",
  "troll-tribunal",
  "trollopedia",
];

export default async function CollectionsPage() {
  // Fetch episode counts per series for display
  const seriesCounts = await prisma.series.findMany({
    where: { slug: { in: SERIES_SLUGS } },
    select: { slug: true, _count: { select: { episodes: true } } },
  }).catch(() => []);
  const countMap = new Map(seriesCounts.map((s) => [s.slug, s._count.episodes]));
  const totalCollectionEpisodes = seriesCounts.reduce((sum, s) => sum + s._count.episodes, 0);

  return (
    <>
      <PageHero cards={SECTION_CARDS.codex} tone="archive"
        title="Collections"
        subtitle={`${totalCollectionEpisodes} episodes, grouped into paths`}
    />

      <div className="mx-auto max-w-7xl px-5 py-10 space-y-12">
        <p className="text-sm text-text-muted max-w-2xl">
          Hand-picked collections to help you discover the best of the Cult of Psyche.
          Each collection groups episodes, lore, and quotes by theme.
        </p>

        {/* Themed Signal Packs — the Guided-Path destinations */}
        <section className="space-y-5">
          <div className="space-y-1">
            <h2 className="font-display text-[34px] font-bold text-ink">
              Themed Signal Packs
            </h2>
            <p className="text-sm text-text-muted max-w-2xl">
              The editorial entry points — each one a map of the cult&rsquo;s
              recurring confrontation with a single question.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {THEMED_COLLECTIONS.map((col) => {
              const a = accentFor(col.accent);
              return (
                <Link
                  key={col.slug}
                  href={`/collections/${col.slug}`}
                  className="border-t-2 border-ink pt-4 pb-5 group relative flex flex-col gap-3"
                >
                  <div className={`${a.icon} transition-transform`}>
                    <CollectionIcon iconKey={col.iconKey} size={36} />
                  </div>
                  <div className="space-y-1">
                    <p className="font-mono text-[12px] uppercase text-text-muted">
                      {col.eyebrow}
                    </p>
                    <h3 className="font-display text-xl font-bold text-ink">
                      {col.title}
                    </h3>
                    <p className={`font-mono text-xs italic ${a.eyebrow} leading-snug`}>
                      &ldquo;{col.subtitle}&rdquo;
                    </p>
                  </div>
                  <p className="text-xs text-text-muted leading-relaxed flex-1 line-clamp-3">
                    {col.description[0]}
                  </p>
                  <span
                    className={`font-mono text-[12px] uppercase ${a.eyebrow} inline-flex items-center gap-2 group-hover:gap-3 transition-all`}
                  >
                    Enter pack
                  </span>
                </Link>
              );
            })}
          </div>
        </section>


        {/* Series-based collections */}
        <section className="space-y-5">
          <div className="space-y-1">
            <h2 className="font-display text-[34px] font-bold text-ink">
              By Series
            </h2>
            <p className="text-sm text-text-muted max-w-2xl">
              Ways into the show&rsquo;s ongoing series: tarot, mythology,
              panels, scary tales.
            </p>
          </div>

        <div className="grid gap-5 sm:grid-cols-2">
          {COLLECTIONS.map((col) => (
            <div
              key={col.title}
              className="border-t-2 border-ink pt-4 pb-5 space-y-3"
            >
              <div className="flex items-center gap-3">
                <div className={col.color}>{col.icon}</div>
                <h2 className="font-display text-[34px] font-bold text-ink">
                  {col.title}
                </h2>
              </div>
              <p className="text-xs text-text-muted leading-relaxed">
                {col.description}
              </p>
              <div className="flex flex-wrap gap-2">
                {col.links.map((link) => {
                  // Extract series slug from href to show episode count
                  const seriesMatch = link.href.match(/series=([a-z0-9-]+)/);
                  const epCount = seriesMatch ? countMap.get(seriesMatch[1]) : undefined;
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      className="press-btn press-btn-sm border-2 border-ink text-ink hover:bg-press-pale gap-1.5"
                    >
                      {link.label}
                      {epCount != null && (
                        <span className="rounded-full bg-elevated px-1.5 py-0.5 text-[12px] text-text-muted">
                          {epCount}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
        </section>


        <div>
          <Link
            href="/start-here"
            className="press-btn border-2 border-ink text-ink hover:bg-press-pale gap-2"
          >
            <IconTransmission size={16} />
            New here? Start Here
          </Link>
        </div>
      </div>
    </>
  );
}
