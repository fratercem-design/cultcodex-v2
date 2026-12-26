import Image from "next/image";
import Link from "next/link";
import { CatCourt } from "@/components/graphics/cat-court";
import { WaitlistForm } from "@/components/marketing/waitlist-form";
import { cardTitle } from "@/lib/cards/card-title";
import { ALL_TAROT_CARDS } from "@/lib/cards/tarot-data";
import { FREE_ORACLE_MONTHLY_LIMIT } from "@/lib/subscription-tiers";
import { DrawCard } from "./draw-card";

const SPREADS = [
  {
    href: "/tarot/oracle",
    art: "/images/press/read2.svg",
    artAlt: "Three tarot cards fanned between two candles",
    title: "Three cards, or five",
    body: "Lay out a full spread for free. Sign in and the Oracle, our AI, reads the cards together.",
    action: "Lay out a spread",
  },
  {
    href: "/cards/reading",
    art: "/images/press/read3.svg",
    artAlt: "Five tarot cards fanned between two candles",
    title: "Ask it something",
    body: "Write your question and draw from the tarot, the archive cards or both. With a free account, every reading is saved.",
    action: "Ask your question",
  },
];

// One Major Arcana pair and an ace from each suit.
const DECK_PREVIEW = ["cop-maj-02", "cop-maj-13", "cop-sig-1", "cop-mir-1", "cop-rel-1", "cop-gli-1"].flatMap(
  (slug) => ALL_TAROT_CARDS.find((c) => c.slug === slug) ?? [],
);

export default function TarotPage() {
  return (
    <>
      <DrawCard />

      <section aria-labelledby="spreads-heading" className="mx-auto max-w-7xl px-5 py-22">
        <h2 id="spreads-heading" className="heading-2">
          Want a longer answer?
        </h2>
        <ul className="mt-9 grid gap-6 md:grid-cols-2">
          {SPREADS.map((s) => (
            <li key={s.href} className="flex flex-col overflow-hidden rounded-[20px] border-4 border-press-ink bg-white text-press-ink">
              <Image src={s.art} alt={s.artAlt} width={480} height={360} className="h-auto w-full border-b-4 border-press-ink" />
              <div className="flex flex-1 flex-col items-start p-7">
                <h3 className="font-gothic text-[44px] font-semibold leading-none">{s.title}</h3>
                <p className="mb-7 mt-4 text-lg leading-normal">{s.body}</p>
                <Link href={s.href} className="press-btn mt-auto bg-press-ink text-white hover:bg-press-blue">
                  {s.action}
                </Link>
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-9 text-lg">
          Rather ask in words?{" "}
          <Link href="/oracle" className="press-link font-bold">
            Ask the Oracle {FREE_ORACLE_MONTHLY_LIMIT} questions free
          </Link>{" "}
          each month. It answers from the show&rsquo;s transcripts and cites the episode.
        </p>
      </section>

      <section aria-labelledby="private-heading" className="bg-press-yellow text-press-ink">
        <div className="mx-auto grid max-w-7xl items-center gap-x-14 gap-y-9 px-5 py-16 md:grid-cols-2">
          <Image
            src="/images/press/read1.svg"
            alt="One tarot card with an open eye, standing between two candles"
            width={480}
            height={360}
            className="h-auto w-full rounded-[20px] border-4 border-press-ink"
          />
          <div>
            <h2 id="private-heading" className="heading-2 text-balance">
              Sit down with Psyche
            </h2>
            <p className="mb-7 mt-5 max-w-[46ch] text-xl leading-normal">
              Private readings with the host aren&rsquo;t open for booking yet. Leave your email and we&rsquo;ll write
              when they are.
            </p>
            <WaitlistForm source="readings-waitlist" />
          </div>
        </div>
      </section>

      <section aria-labelledby="deck-heading" className="mx-auto max-w-7xl px-5 py-22">
        <h2 id="deck-heading" className="heading-2">
          The Cult of Psyche deck
        </h2>
        <p className="mt-4 max-w-[60ch] text-xl leading-normal">
          80 painted cards: 24 Major Arcana and four suits called Signals, Mirrors, Relics and Glitches. You can draw
          from all of them here today. A printed deck is planned.
        </p>
        <ul className="mt-9 grid grid-cols-2 gap-x-5 gap-y-7 sm:grid-cols-3 lg:grid-cols-6">
          {DECK_PREVIEW.map((c) => (
            <li key={c.slug}>
              <Image
                src={`/cards/art/${c.slug}.webp`}
                alt=""
                width={400}
                height={600}
                sizes="(max-width: 640px) 45vw, (max-width: 1024px) 30vw, 200px"
                className="aspect-[2/3] w-full rounded-xl object-cover"
              />
              <h3 className="mt-3 font-gothic text-[26px] font-semibold leading-none">{cardTitle(c.title)}</h3>
            </li>
          ))}
        </ul>
        <div className="mt-14 rounded-[20px] bg-press-pale p-7 text-press-ink sm:p-10">
          <h3 className="font-gothic text-[44px] font-semibold leading-none">Hear when it&rsquo;s printed</h3>
          <p className="mb-6 mt-3 text-lg">First to know, first access, and founding supporter pricing.</p>
          <WaitlistForm source="tarot-waitlist" action="Notify me" />
        </div>
      </section>

      <p className="mx-auto max-w-7xl px-5 pb-14 text-[17px] text-ink-2">
        Readings are for reflection and entertainment. They aren&rsquo;t medical, legal or financial advice.
      </p>

      <CatCourt />
    </>
  );
}