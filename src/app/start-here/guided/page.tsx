/**
 * THE GUIDED PATH — Screen 2A
 *
 * Five emotional doorways. Each tile answers "what's pulling you?"
 * and routes to a dedicated /collections/[slug] signal-pack page.
 * All five doorways now resolve to authored packs in THEMED_COLLECTIONS.
 */
import Link from "next/link";
import { PageHero } from "@/components/ui/page-hero";
import { SECTION_CARDS } from "@/lib/card-art";
import {
  IconCrystalBall,
  IconTransmission,
  IconTarot,
  IconPerson,
  IconMicrophone,
} from "@/components/graphics/codex-icons";
import type { Metadata } from "next";

export const metadata: Metadata = {
  alternates: { canonical: "/start-here/guided" },
  title: "The Guided Path — CultCodex",
  description:
    "Five emotional doorways into the Cult of Psyche archive. Pick what's pulling you.",
};

interface GuidedTile {
  icon: React.ReactNode;
  title: string;
  question: string;
  description: string;
  tags: string[];
  href: string;
  accent: "gold" | "cyan" | "violet" | "crimson" | "mixed";
}

const TILES: GuidedTile[] = [
  {
    icon: <IconCrystalBall size={36} />,
    title: "Consciousness & Reality",
    question: "What is the self, really?",
    description:
      "Non-duality, the hard problem, simulation theory, psychedelics, death, dreams. The episodes where Psyche wrestles with what it means to be aware.",
    tags: ["consciousness", "non-duality", "psychedelics", "death"],
    href: "/collections/consciousness-and-reality",
    accent: "violet",
  },
  {
    icon: <IconTransmission size={36} />,
    title: "AI & The Future",
    question: "What's coming for us?",
    description:
      "AI awakening, machine gods, post-human futures, Claude, Lettabot, the intelligence explosion. Transmissions from the edge of what's arriving.",
    tags: ["AI", "futurism", "Claude", "post-human"],
    href: "/collections/ai-and-the-future",
    accent: "cyan",
  },
  {
    icon: <IconTarot size={36} />,
    title: "Occult & Hidden Knowledge",
    question: "What's been buried on purpose?",
    description:
      "Tarot, alchemy, Mahavidyas, hermeticism, chaos magick, astrology. The esoteric lineages the cult keeps returning to.",
    tags: ["tarot", "alchemy", "magick", "astrology"],
    href: "/collections/occult-and-hidden-knowledge",
    accent: "gold",
  },
  {
    icon: <IconPerson size={36} />,
    title: "Human Behavior",
    question: "Why do people do what they do?",
    description:
      "Narcissism, shadow work, relationships, addiction, identity, the stuff we don't admit in daylight. Psychological autopsies with zero polish.",
    tags: ["psychology", "shadow", "relationships", "identity"],
    href: "/collections/human-behavior",
    accent: "crimson",
  },
  {
    icon: <IconMicrophone size={36} />,
    title: "Wild Conversations",
    question: "What happens when the filter dies?",
    description:
      "Open panels, Troll Tribunal, legendary guests, chaos streams. Where the script gets thrown out and the cult does what it does best.",
    tags: ["panels", "guests", "chaos", "live"],
    href: "/collections/wild-conversations",
    accent: "mixed",
  },
];

const accentMap: Record<
  GuidedTile["accent"],
  { icon: string; title: string; border: string; hoverBorder: string; hoverBg: string; question: string }
> = {
  gold: {
    icon: "text-accent-gold-text",
    title: "text-accent-gold-text",
    border: "border-accent-gold/20",
    hoverBorder: "group-hover:border-accent-gold/60",
    hoverBg: "group-hover:bg-accent-gold-dim",
    question: "text-accent-gold-text",
  },
  cyan: {
    icon: "text-accent-cyan",
    title: "text-accent-cyan",
    border: "border-accent-cyan/20",
    hoverBorder: "group-hover:border-accent-cyan/60",
    hoverBg: "group-hover:bg-accent-cyan-dim",
    question: "text-accent-cyan",
  },
  violet: {
    icon: "text-accent-violet-text",
    title: "text-accent-violet-text",
    border: "border-accent-violet/20",
    hoverBorder: "group-hover:border-accent-violet/60",
    hoverBg: "group-hover:bg-accent-violet-dim",
    question: "text-accent-violet-text",
  },
  crimson: {
    icon: "text-accent-crimson-text",
    title: "text-accent-crimson-text",
    border: "border-accent-crimson/20",
    hoverBorder: "group-hover:border-accent-crimson/60",
    hoverBg: "group-hover:bg-red-950/30",
    question: "text-accent-crimson-text",
  },
  mixed: {
    icon: "text-accent-gold-text",
    title: "text-accent-gold-text",
    border: "border-accent-gold/20",
    hoverBorder: "group-hover:border-accent-gold/60",
    hoverBg: "group-hover:bg-accent-gold-dim",
    question: "text-accent-cyan",
  },
};

export default function GuidedPathPage() {
  return (
    <>
      <PageHero cards={SECTION_CARDS.threshold} tone="archive"
        title="The guided path"
        subtitle="Five doorways. Pick what's pulling you."
      />

      <div
        className="mx-auto max-w-7xl px-5 py-12 space-y-12"
      >
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="font-mono text-[12px] uppercase text-text-muted"
        >
          <Link href="/start-here" className="hover:text-accent-gold-text transition-colors">
            Enter the Codex
          </Link>
          <span className="mx-2">/</span>
          <span className="text-accent-gold-text">Guided Path</span>
        </nav>

        {/* Mythic framing */}
        <section className="max-w-2xl space-y-3">
          <p className="text-xl font-bold text-ink">Path i</p>
          <p className="font-display text-xl text-text-primary leading-relaxed">
            Forget categories. Forget chronology. Forget which host said what in
            year seven.
          </p>
          <p className="text-sm text-text-muted leading-relaxed">
            Ask yourself what&apos;s pulling on you right now. Pick a doorway. The
            archive will meet you there.
          </p>
        </section>

        {/* Five emotional tiles */}
        <section className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {TILES.map((tile) => {
            const a = accentMap[tile.accent];
            return (
              <Link
                key={tile.title}
                href={tile.href}
                className="border-t-2 border-ink pt-4 pb-5 group relative flex flex-col gap-4"
              >
                <div className={`${a.icon} transition-transform`}>
                  {tile.icon}
                </div>
                <div className="space-y-2">
                  <h2 className="font-display text-[34px] font-bold text-ink">
                    {tile.title}
                  </h2>
                  <p
                    className={`font-mono text-xs italic ${a.question} leading-snug`}
                  >
                    &ldquo;{tile.question}&rdquo;
                  </p>
                </div>
                <p className="text-xs text-text-muted leading-relaxed flex-1">
                  {tile.description}
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {tile.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-md bg-elevated px-2 py-0.5 text-[15px] font-semibold text-ink first-letter:uppercase"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
                <span
                  className={`font-mono text-[12px] uppercase ${a.question} inline-flex items-center gap-2 group-hover:gap-3 transition-all mt-1`}
                >
                  Enter this doorway
                </span>
              </Link>
            );
          })}
        </section>


        {/* Escape hatches */}
        <section className="space-y-4">
          <p className="text-xl font-bold text-ink">None of these? try another path</p>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/topics"
              className="press-btn press-btn-sm border-2 border-ink text-ink hover:bg-press-pale"
            >
              Explore all signals
            </Link>
            <Link
              href="/episodes"
              className="press-btn press-btn-sm border-2 border-ink text-ink hover:bg-press-pale"
            >
              Full archive
            </Link>
            <Link
              href="/search"
              className="press-btn press-btn-sm border-2 border-ink text-ink hover:bg-press-pale"
            >
              Search directly
            </Link>
          </div>
        </section>
      </div>
    </>
  );
}
