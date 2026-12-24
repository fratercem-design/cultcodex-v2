import Link from "next/link";
import { FindCard, OracleCard, TraceCard } from "@/components/graphics/press-cards";
import { FREE_ORACLE_MONTHLY_LIMIT } from "@/lib/subscription-tiers";

// The three verbs are the site's navigation grammar: Search finds a moment,
// People traces a pattern, the Oracle answers a question with citations.
const WAYS = [
  {
    Card: FindCard,
    title: "Find a moment",
    body: "Search by person, subject, symbol or exact phrase, then jump to the timestamp.",
    href: "/search",
    action: "Search the archive",
  },
  {
    Card: TraceCard,
    title: "Trace a pattern",
    body: "Follow recurring guests, shifting alliances and the themes the show keeps returning to.",
    href: "/people",
    action: "Browse people",
  },
  {
    Card: OracleCard,
    title: "Ask the Oracle",
    body: "The Oracle answers from transcripts, lore and profiles, and cites the episode and timestamp.",
    href: "/oracle",
    action: `Ask ${FREE_ORACLE_MONTHLY_LIMIT} questions free`,
  },
];

export function WaysIn() {
  return (
    <section aria-labelledby="ways-in-heading" className="bg-press-pale">
      <div className="mx-auto max-w-7xl px-5 py-22">
        <h2 id="ways-in-heading" className="heading-2 max-w-[18ch] text-balance">
          Watch the show. Then see what the show reveals.
        </h2>
        <div className="mt-11 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {WAYS.map(({ Card, title, body, href, action }) => (
            <Link key={href} href={href} className="group block">
              <Card className="block h-auto w-full max-w-sm sm:max-w-none" />
              {/* The card draws its own title; this is the readable one. */}
              <h3 className="sr-only">{title}</h3>
              <span className="mt-4 block text-lg leading-normal">
                {body} <strong className="underline underline-offset-4 group-hover:text-evidence">{action}</strong>
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
