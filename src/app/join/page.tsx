
import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { PageHero } from "@/components/ui/page-hero";
import { SECTION_CARDS } from "@/lib/card-art";
import { getCounts } from "@/lib/queries/stats";
import { buildMetadata } from "@/lib/seo";
import { CommunityEmailSignup } from "@/components/join/community-email-signup";

export const revalidate = 600;

export const metadata: Metadata = buildMetadata({
  title: "Join the Cult",
  description:
    "Become part of the Cult of Psyche community. Watch live, join an open panel, or receive new transmissions by email.",
  path: "/join",
});

const WAYS = [
  {
    glyph: "◎",
    title: "Watch Live",
    body: "Cult of Psyche streams live — open panels, tarot, and unscripted conversation. Drop in, lurk, or jump on the panel.",
    href: "/cult-live",
    cta: "Enter the live room",
  },
  {
    glyph: "◈",
    title: "Join the Panel",
    body: "The show is an open panel. Read the practical guide, then bring a clear question or perspective when the room opens.",
    href: "/appear",
    cta: "Read the panel guide",
  },
];

export default async function JoinPage() {
  const stats = await getCounts().catch(() => ({
    episodes: 0, segments: 0, people: 0, topics: 0,
    lore: 0, quotes: 0, totalHours: 0, transcribedEpisodes: 0, transcribedPct: 0,
  }));

  return (
    <>
      <PageHero cards={SECTION_CARDS.initiation} tone="play"
        title="Join the cult"
        subtitle="There's no membership card. Only a door."
      />

      <div className="mx-auto max-w-7xl px-5 py-12 space-y-16">

        {/* Intro */}
        <section className="grid items-center gap-x-12 gap-y-8 lg:grid-cols-[3fr_2fr]">
          <Image
            src="/images/art/red-door.webp"
            alt="Woodcut print: a red door stands open in a desert under a sleeping sun, with candles leading a robed figure to the sea and stars inside."
            width={2048}
            height={1152}
            sizes="(max-width: 1024px) 100vw, 740px"
            priority
            className="h-auto w-full rounded-[20px]"
          />
          <div className="space-y-5">
          <p className="text-sm text-text-muted leading-relaxed">
            <span className="text-text-primary font-semibold">Cult of Psyche</span> is a live,
            unscripted internet show — tarot, consciousness, spirituality, open-panel debates, and
            the strange edges of human behavior. The &ldquo;cult&rdquo; is the community that grew
            around it: the panelists, the lurkers, the ride-or-dies, the trolls who secretly care.
          </p>
          <p className="font-mono text-[12px] text-text-muted leading-relaxed">
            {stats.episodes.toLocaleString("en-US")}+ transmissions · {stats.people.toLocaleString("en-US")} voices
            · {stats.totalHours.toLocaleString("en-US")}+ hours · one growing mythology.
          </p>
          <div className="pt-2">
            <Link
              href="/cult-live"
              className="press-btn bg-press-ink text-white hover:bg-press-blue"
            >
              Watch the next transmission
            </Link>
          </div>
          </div>
        </section>

        {/* Ways to join */}
        <section className="space-y-6">
          <p className="text-xl font-bold text-ink">Ways in</p>
          <div className="grid gap-4 sm:grid-cols-2">
            {WAYS.map((w) => (
              <Link
                key={w.title}
                href={w.href}
                className="border-t-2 border-ink pt-4 pb-5 group space-y-3"
              >
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xl text-accent-gold-text">{w.glyph}</span>
                  <h2 className="font-display text-[34px] font-bold transition-colors group-hover:text-evidence">
                    {w.title}
                  </h2>
                </div>
                <p className="text-sm text-text-muted leading-relaxed">{w.body}</p>
                <p className="font-mono text-[12px] uppercase text-accent-gold-text group-hover:text-accent-gold-text transition-colors">
                  {w.cta}
                </p>
              </Link>
            ))}
            <CommunityEmailSignup />
          </div>
        </section>


        <section className="border-t-2 border-ink pt-4 pb-5 max-w-2xl space-y-3">
          <p className="text-xl font-bold text-ink">Looking for membership</p>
          <p className="text-sm leading-relaxed text-text-muted">
            Observer access opens the public index and samples. Initiate+ opens the sealed transcript and intelligence layer.
          </p>
          <Link href="/premium" className="font-mono text-xs text-accent-gold-text underline underline-offset-4">
            Compare Initiate+ and Oracle on the single membership page
          </Link>
          <p className="text-sm leading-relaxed text-text-muted">
            Supporting the show on YouTube instead?
          </p>
          <Link href="/youtube-members" className="font-mono text-xs text-accent-violet-text underline underline-offset-4">
            See the $5 and $10 channel memberships and member emojis
          </Link>
        </section>


        {/* Close */}
        <section className="space-y-3">
          <p className="font-serif text-sm italic text-text-muted">What is remembered, lives.</p>
          <div className="flex flex-wrap gap-3">
            <Link href="/start-here" className="press-btn press-btn-sm border-2 border-ink text-ink hover:bg-press-pale">
              Start here
            </Link>
            <Link href="/appear" className="press-btn press-btn-sm border-2 border-ink text-ink hover:bg-press-pale">
              Appear on the show
            </Link>
          </div>
        </section>
      </div>
    </>
  );
}
