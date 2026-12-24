import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { SYMBOLS } from "@/lib/symbols/data";
import { SymbolGlyph } from "@/components/symbols/symbol-glyph";
import { clipMetaDescription, jsonLdScript } from "@/lib/seo";

export const dynamic = "force-static";


export function generateStaticParams() {
  return SYMBOLS.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const symbol = SYMBOLS.find((s) => s.slug === slug);
  if (!symbol) return {};

  return {
    title: `${symbol.name} — Symbol Encyclopedia — CultCodex`,
    description: clipMetaDescription(`${symbol.tagline} ${symbol.history}`),
    keywords: symbol.keywords,
    alternates: { canonical: `/symbols/${symbol.slug}` },
    openGraph: {
      title: `${symbol.name} — CultCodex Symbol Encyclopedia`,
      description: symbol.tagline,
    },
  };
}

export default async function SymbolDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const symbol = SYMBOLS.find((s) => s.slug === slug);
  if (!symbol) notFound();

  const relatedSymbols = SYMBOLS.filter((s) =>
    symbol.relatedSlugs.includes(s.slug)
  );

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: `${symbol.name} — Symbol Encyclopedia`,
    description: symbol.tagline,
    url: `https://cultcodex.me/symbols/${symbol.slug}`,
    keywords: symbol.keywords.join(", "),
    mainEntity: {
      "@type": "Article",
      headline: symbol.name,
      description: `${symbol.history} ${symbol.occultMeaning}`,
      author: {
        "@type": "Organization",
        name: "CultCodex",
      },
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(jsonLd) }}
      />
      <div className="min-h-screen bg-void">
        <div className="mx-auto max-w-7xl px-5 py-8 *:max-w-3xl">
          {/* Breadcrumb */}
          <nav className="mb-8 flex items-center gap-2 font-mono text-[12px] text-text-muted">
            <Link href="/" className="hover:text-accent-gold-text transition-colors">
              CODEX
            </Link>
            <span>/</span>
            <Link href="/symbols" className="hover:text-accent-gold-text transition-colors">
              SYMBOLS
            </Link>
            <span>/</span>
            <span className="text-text-primary">{symbol.name.toUpperCase()}</span>
          </nav>

          {/* Hero glyph + name */}
          <header className="mb-10 space-y-5">
            <div
              className="text-accent-gold-text"
              style={{ filter: "drop-shadow(0 0 28px rgba(200,169,107,0.45))" }}
              aria-hidden="true"
            >
              <SymbolGlyph slug={symbol.slug} glyph={symbol.glyph} size={120} />
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-3 flex-wrap">
                <h1 className="font-display font-bold text-[clamp(44px,6.4vw,92px)]">
                  {symbol.name}
                </h1>
                <span
                  className="rounded-md bg-elevated px-2 py-0.5 text-[15px] font-semibold text-ink first-letter:uppercase inline-flex items-center"
                >
                  {symbol.category}
                </span>
              </div>
              <p className="font-mono text-sm text-text-muted italic leading-relaxed">
                {symbol.tagline}
              </p>
            </div>
          </header>

          {/* Content sections */}
          <div className="space-y-10">
            {/* History */}
            <section>
              <p className="text-xl font-bold text-ink">History</p>
          <p className="text-sm text-text-muted leading-relaxed">{symbol.history}</p>
            </section>

            <div className="h-px bg-border" />

            {/* Occult Meaning */}
            <section>
              <p className="text-xl font-bold text-ink">Occult meaning</p>
          <p className="text-sm text-text-muted leading-relaxed">{symbol.occultMeaning}</p>
            </section>

            <div className="h-px bg-border" />

            {/* Modern Interpretation */}
            <section>
              <p className="text-xl font-bold text-ink">Modern interpretation</p>
          <p className="text-sm text-text-muted leading-relaxed">
                {symbol.modernInterpretation}
              </p>
            </section>

            <div className="h-px bg-border" />

            {/* Associated Archetypes */}
            <section>
              <p className="text-xl font-bold text-ink">Associated archetypes</p>
          <div className="flex flex-wrap gap-2">
                {symbol.associatedArchetypes.map((archetype) => (
                  <Link
                    key={archetype}
                    href="/archetype-quiz"
                    className="press-btn press-btn-sm border-2 border-ink text-ink hover:bg-press-pale gap-1.5"
                  >
                    <span aria-hidden="true">◈</span>
                    {archetype}
                  </Link>
                ))}
              </div>
            </section>

            {/* Related Symbols */}
            {relatedSymbols.length > 0 && (
              <>
                <div className="h-px bg-border" />
                <section>
                  <p className="text-xl font-bold text-ink">Related symbols</p>
          <div className="grid gap-3 sm:grid-cols-3">
                    {relatedSymbols.map((related) => (
                      <Link
                        key={related.slug}
                        href={`/symbols/${related.slug}`}
                        className="border-t-2 border-ink pt-4 pb-5 group flex flex-col gap-2"
                      >
                        <span className="text-accent-gold-text group-hover:text-accent-gold-text transition-colors">
                          <SymbolGlyph slug={related.slug} glyph={related.glyph} size={32} />
                        </span>
                        <span className="font-mono text-xs text-text-primary group-hover:text-accent-gold-text transition-colors">
                          {related.name}
                        </span>
                        <span className="font-mono text-[12px] text-text-muted line-clamp-1">
                          {related.tagline}
                        </span>
                      </Link>
                    ))}
                  </div>
                </section>
              </>
            )}

            {/* Keywords (for SEO, visually subtle) */}
            <section className="border-t-2 border-ink pt-4 pb-5">
              <p className="text-xl font-bold text-ink">Related topics</p>
          <div className="flex flex-wrap gap-2">
                {symbol.keywords.map((kw) => (
                  <span
                    key={kw}
                    className="rounded-md bg-elevated px-2 py-0.5 text-[15px] font-semibold text-ink first-letter:uppercase"
                  >
                    {kw}
                  </span>
                ))}
              </div>
            </section>
          </div>

          {/* Footer CTAs */}
          <footer className="mt-12 pt-8 border-t border-border">
            <p className="text-xl font-bold text-ink">Continue your research</p>
          <div className="flex flex-wrap gap-3">
              <Link
                href="/psychenomicon"
                className="press-btn press-btn-sm border-2 border-ink text-ink hover:bg-press-pale gap-2"
              >
                Explore The Psychenomicon
              </Link>
              <Link
                href="/archetype-quiz"
                className="press-btn press-btn-sm bg-press-ink text-white hover:bg-press-blue gap-2"
              >
                Discover Your Archetype
              </Link>
              <Link
                href="/symbols"
                className="press-btn press-btn-sm border-2 border-ink text-ink hover:bg-press-pale gap-2"
              >
                ← All Symbols
              </Link>
            </div>
          </footer>
        </div>
      </div>
    </>
  );
}
