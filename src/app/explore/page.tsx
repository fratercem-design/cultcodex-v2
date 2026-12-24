import Link from "next/link";
import type { Metadata } from "next";
import { PillarGlyph } from "@/components/graphics/pillar-glyph";
import { PILLARS } from "@/lib/pillars/pillars";
import { buildMetadata } from "@/lib/seo";
import { SITE_DIRECTORY } from "@/lib/site-directory";

export const revalidate = 3600;

export const metadata: Metadata = buildMetadata({
  title: "Explore the Archive — Tarot, Consciousness, Occult, AI & More",
  description:
    "Explore the major subjects of the Cult of Psyche archive: tarot, consciousness, the occult, AI, astrology, spirituality, human behavior, and open-panel internet culture.",
  path: "/explore",
});

const COUNT_WORDS: Record<number, string> = { 8: "Eight", 9: "Nine", 10: "Ten", 11: "Eleven", 12: "Twelve" };

export default function ExploreIndexPage() {
  return (
    <div className="mx-auto max-w-7xl px-5 pb-24 pt-12">
      <h1 className="heading-1">{COUNT_WORDS[PILLARS.length] ?? PILLARS.length} themes</h1>
      <p className="mt-6 max-w-[54ch] text-xl leading-normal">
        The territories the show keeps returning to. Each has a guide and every related episode.
      </p>

      <ul className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {PILLARS.map((p) => (
          <li key={p.slug}>
            <Link
              href={`/explore/${p.slug}`}
              className="group flex h-full flex-col rounded-[18px] border-3 border-press-ink bg-white p-3 text-press-ink"
            >
              <PillarGlyph slug={p.slug} className="block h-auto w-full" />
              <span className="px-2 pb-2.5 pt-4">
                <h2 className="text-[34px] leading-[0.95] group-hover:text-press-blue">{p.title}</h2>
                <span className="mt-2 block text-[17px] leading-snug">{p.tagline}</span>
              </span>
            </Link>
          </li>
        ))}
        <li>
          <Link
            href="/start-here"
            className="group flex h-full flex-col justify-between gap-6 rounded-[18px] bg-press-ink px-6 py-7 text-white"
          >
            <span className="font-gothic text-5xl font-semibold leading-[0.95]">Let the archive find you</span>
            <span className="text-lg leading-normal">
              Not sure where to begin? Start with six questions.{" "}
              <strong className="text-press-yellow underline underline-offset-4 group-hover:text-white">Start here</strong>
            </span>
          </Link>
        </li>
      </ul>

      <section aria-labelledby="directory-heading" className="mt-22 border-t-3 border-ink pt-8">
        <h2 id="directory-heading" className="heading-2">
          Everything in the archive
        </h2>
        <p className="mt-3 text-lg text-ink-2">Every section of CultCodex, grouped by what you came to do.</p>
        <div className="mt-10 grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {SITE_DIRECTORY.map((group) => (
            <nav key={group.title} aria-label={group.title}>
              <h3 className="mb-3 font-gothic text-3xl font-semibold leading-none">{group.title}</h3>
              <ul className="border-t border-line-strong">
                {group.links.map((link) => (
                  <li key={link.href} className="border-b border-line-strong">
                    <Link href={link.href} className="group block py-3">
                      <span className="text-lg font-semibold group-hover:text-evidence">{link.label}</span>
                      <span className="block text-base leading-snug text-ink-2">{link.blurb}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
      </section>
    </div>
  );
}
