import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { getLoreEntries } from "@/lib/queries/lore";
import { PageHero } from "@/components/ui/page-hero";
import { cardArtUrl } from "@/lib/card-art";

export const revalidate = 600;

export const metadata: Metadata = {
  alternates: { canonical: "/fun" },
  title: "The Fun Wing — CultCodex",
  description:
    "The unserious wing of the archive — humorous lore, the Drama Files, quizzes, oracles, and at least one door that isn't on the map.",
};

const ATTRACTIONS: { label: string; href: string; blurb: string; art: string }[] = [
  {
    label: "The Panelverse Game Show",
    href: "/gameshow",
    art: "stream-freakshow",
    blurb: "100 questions, five rounds. Screen-share it and let chat play.",
  },
  {
    label: "Draw from the Deck",
    href: "/draw",
    art: "panel-taro",
    blurb: "Three random cards from the archive. Reload to draw again.",
  },
  {
    label: "Today's Draw",
    href: "/draw/today",
    art: "panel-trixie",
    blurb: "One shared draw a day — the same three cards for everyone.",
  },
  {
    label: "The Bestiary",
    href: "/bestiary",
    art: "stream-thing",
    blurb: "A field guide to the entities the cult summoned into being.",
  },
  {
    label: "The Trollopedia",
    href: "/trollopedia",
    art: "stream-trolltribunal",
    blurb: "The field guide to the trolls. Do not feed.",
  },
  {
    label: "The Prophecy Ledger",
    href: "/prophecies",
    art: "stream-threeam",
    blurb: "Every omen on record. Accuracy not guaranteed.",
  },
  {
    label: "The Drama Files",
    href: "/drama",
    art: "stream-court",
    blurb: "Case files on the least dignified moments in cult history.",
  },
  {
    label: "Articles",
    href: "/articles",
    art: "panel-rando",
    blurb: "Long-form field reports drawn from the show.",
  },
  {
    label: "Archetype Quiz",
    href: "/archetype-quiz",
    art: "panel-eldo",
    blurb: "Find out which pattern has been wearing you as a costume.",
  },
  {
    label: "Ask the Oracle",
    href: "/oracle",
    art: "stream-nyx",
    blurb: "Pose a question. Receive an answer. Regret is optional.",
  },
  {
    label: "Tarot",
    href: "/tarot",
    art: "stream-reading",
    blurb: "The cards were here before you and will be here after.",
  },
  {
    label: "Quotes",
    href: "/quotes",
    art: "stream-loudhound",
    blurb: "Things that were actually said, on the record, out loud.",
  },
];

export default async function FunPage() {
  // Prerendering runs without a database, so a query rejection must degrade
  // to the empty state below rather than failing the whole build.
  const humorous = await getLoreEntries({ canon: "humorous", take: 24 }).catch(
    () => []
  );

  return (
    <div className="min-h-screen bg-void">
      <PageHero
        tone="play"
        title="The Fun Wing"
        subtitle={
          <>
            The archive keeps the record. This wing keeps the jokes. Humorous
            lore, incident files, quizzes, and oracles — everything the
            serious halls pretend not to know about.
          </>
        }
      />

      <div className="mx-auto max-w-7xl px-5 py-10 space-y-12">
        {/* Attractions */}
        <section className="space-y-4">
          <p className="text-xl font-bold text-ink">Attractions</p>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {ATTRACTIONS.map((a) => (
              <Link
                key={a.href}
                href={a.href}
                className="group border-t-2 border-ink pt-4 pb-5"
              >
                <Image src={cardArtUrl(a.art)} alt="" width={640} height={320} sizes="(max-width: 640px) 100vw, 400px" className="mb-4 h-44 w-full rounded-[20px] object-cover" />
                <div className="space-y-1.5">
                <p className="font-display text-xl font-bold text-text-primary group-hover:text-accent-gold-text transition-colors">
                  {a.label}
                </p>
                <p className="text-[12px] text-text-muted leading-relaxed">{a.blurb}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Humorous lore */}
        <section className="space-y-4">
          <p className="text-xl font-bold text-ink">Humorous canon</p>
{humorous.length === 0 ? (
            <div className="border-t-2 border-ink pt-4 pb-5">
              <p className="text-sm text-text-muted">
                No entries have been declared officially funny yet. The
                committee is deliberating.
              </p>
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {humorous.map((entry) => (
                <Link
                  key={entry.slug}
                  href={`/lore/${entry.slug}`}
                  className="border-t-2 border-ink pt-4 pb-5 group space-y-1"
                >
                  <p className="font-mono text-xs font-medium text-text-primary group-hover:text-accent-gold-text transition-colors">
                    {entry.title}
                  </p>
                  {entry.summary && (
                    <p className="text-[12px] text-text-muted leading-relaxed line-clamp-2">
                      {entry.summary}
                    </p>
                  )}
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Hidden-doors tease */}
        <section className="pt-4 border-t border-border">
          <p className="font-mono text-[12px] text-text-muted leading-relaxed">
            Not everything in the archive is on the map.
            <br />
            Some doors only open for those who look at the small things.
          </p>
        </section>
      </div>
    </div>
  );
}
