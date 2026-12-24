import Link from "next/link";
import type { Metadata } from "next";
import { getLoreEntries, getLoreCount } from "@/lib/queries/lore";
import { PageHero } from "@/components/ui/page-hero";

export const revalidate = 600;

export const metadata: Metadata = {
  alternates: { canonical: "/articles" },
  title: "Cult of Psyche Articles & Deep Dives — CultCodex",
  description:
    "Long-form writing drawn from the show — essays, deep dives, and field reports from inside the Cult of Psyche.",
};

export default async function ArticlesPage() {
  // Prerendering runs without a database, so a query rejection must degrade
  // to the empty state below rather than failing the whole build.
  const [entries, total] = await Promise.all([
    getLoreEntries({ category: "article", take: 100 }).catch(() => []),
    getLoreCount({ category: "article" }).catch(() => 0),
  ]);

  return (
    <div className="min-h-screen bg-void">
      <PageHero
        tone="archive"
        title="Articles"
        cards={["stream-cookies", "panel-rando", "panel-dr-orion"]}
        subtitle={
          <>
            Long-form writing drawn from the show — essays, deep dives, and
            field reports from inside the Cult of Psyche.{" "}
            <span className="mt-2 block text-lg">{total} article{total === 1 ? "" : "s"} in the record</span>
          </>
        }
      />

      <div className="mx-auto max-w-7xl px-5 py-10 space-y-4 *:max-w-3xl">
        {entries.length === 0 ? (
          <div className="border-t-2 border-ink pt-4 pb-5 space-y-3">
            <p className="text-xl font-bold text-ink">Presses warming up</p>
          <p className="text-sm text-text-muted max-w-sm leading-relaxed">
              The first field reports are being transcribed. Until then, the{" "}
              <Link href="/lore" className="text-accent-violet-text underline underline-offset-4">
                lore archive
              </Link>{" "}
              runs deep.
            </p>
          </div>
        ) : (
          entries.map((entry) => (
            <Link
              key={entry.slug}
              href={`/lore/${entry.slug}`}
              className="border-t-2 border-ink pt-4 pb-5 group block"
            >
              <div className="space-y-1.5">
                <h2 className="font-display text-[34px] font-bold transition-colors text-ink group-hover:text-evidence">
                  {entry.title}
                </h2>
                {entry.summary && (
                  <p className="text-xs text-text-muted leading-relaxed line-clamp-3">
                    {entry.summary}
                  </p>
                )}
                <p className="font-mono text-[12px] uppercase text-text-muted pt-1">
                  Read the full report
                </p>
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
