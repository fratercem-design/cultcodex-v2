import Link from "next/link";
import type { Metadata } from "next";
import { SYMBOLS } from "@/lib/symbols/data";
import type { SymbolEntry } from "@/lib/symbols/data";
import { SymbolGlyph } from "@/components/symbols/symbol-glyph";
import { PageHero } from "@/components/ui/page-hero";

export const dynamic = "force-static";

export const metadata: Metadata = {
  alternates: { canonical: "/symbols" },
  title: "Symbol Encyclopedia — CultCodex",
  description:
    "Comprehensive history, occult meaning, and modern interpretation of the most significant esoteric symbols — from the Ouroboros to the Chaos Star.",
  openGraph: {
    title: "Symbol Encyclopedia — CultCodex",
    description:
      "History, occult meaning, and modern interpretation of the most significant esoteric symbols.",
  },
};



export default function SymbolsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  // Keep the parameter in the signature for stable routing. This force-static
  // page renders the full collection rather than applying server-side filters.
  void searchParams;

  return (
    <div className="min-h-screen bg-void">
      <PageHero
        tone="myth"
        title="Symbol encyclopedia"
        subtitle="History, occult meaning, and modern interpretation of the most significant esoteric symbols, from the ancient Egyptian wedjat to the modern Chaos Star. Each entry draws on genuine historical sources."
      />

      <section className="mx-auto max-w-7xl px-5 py-10">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {SYMBOLS.map((symbol) => (
            <SymbolCard key={symbol.slug} symbol={symbol} />
          ))}
        </div>
      </section>
    </div>
  );
}

function SymbolCard({ symbol }: { symbol: SymbolEntry }) {
  return (
    <Link
      href={`/symbols/${symbol.slug}`}
      className="border-t-2 border-ink pt-4 pb-5 group duration-200 flex flex-col gap-3"
    >
      {/* Glyph */}
      <div className="text-accent-gold-text group-hover:text-accent-gold-text transition-colors duration-200">
        <SymbolGlyph slug={symbol.slug} glyph={symbol.glyph} size={48} />
      </div>

      {/* Name + tagline */}
      <div className="flex-1 min-w-0 space-y-1.5">
        <p className="font-display text-xl font-bold text-text-primary group-hover:text-accent-gold-text transition-colors">
          {symbol.name}
        </p>
        <p className="font-mono text-[12px] text-text-muted leading-relaxed line-clamp-2">
          {symbol.tagline}
        </p>
      </div>

      {/* Category badge */}
      <div>
        <span
          className="rounded-md bg-elevated px-2 py-0.5 text-[15px] font-semibold text-ink first-letter:uppercase inline-flex items-center"
        >
          {symbol.category}
        </span>
      </div>
    </Link>
  );
}
