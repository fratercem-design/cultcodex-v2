import Link from "next/link";
import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { NOT_REMOVED_LORE } from "@/lib/lore/removed-lore";
import { PageHero } from "@/components/ui/page-hero";

export const revalidate = 600;

export const metadata: Metadata = {
  alternates: { canonical: "/trollopedia" },
  title: "The Trollopedia — CultCodex",
  description:
    "The field guide to the trolls of the Cult of Psyche — every raider, sock puppet, and bridge-dweller the archive has catalogued.",
};

const CANON_BADGE: Record<string, { label: string; cls: string }> = {
  canonical: { label: "CANON", cls: "border-accent-cyan/40 text-accent-cyan bg-accent-cyan/10" },
  speculative: { label: "SPECULATIVE", cls: "border-accent-gold/40 text-accent-gold-text bg-accent-gold/10" },
  community_myth: { label: "COMMUNITY MYTH", cls: "border-accent-violet/40 text-accent-violet-text bg-accent-violet/10" },
  disputed: { label: "DISPUTED", cls: "border-red-400/40 text-red-400 bg-red-500/10" },
  humorous: { label: "HUMOROUS", cls: "border-accent-gold/40 text-accent-gold-text bg-accent-gold/10" },
};

export default async function TrollopediaPage() {
  const entries = await prisma.loreEntry
    .findMany({
      where: {
        ...NOT_REMOVED_LORE,
        OR: [
          { title: { contains: "troll", mode: "insensitive" } },
          { summary: { contains: "troll", mode: "insensitive" } },
        ],
      },
      select: { title: true, slug: true, summary: true, canonStatus: true },
      orderBy: { title: "asc" },
      take: 300,
    })
    .catch(() => []);

  return (
    <div>
      <PageHero
        tone="myth"
        title="The Trollopedia"
        subtitle={
          <>
            The archive&rsquo;s field guide to its oldest institution: the trolls. Raiders, sock puppets,
            bridge-dwellers, and the whole catalogued bloodline. {entries.length} entr
            {entries.length === 1 ? "y" : "ies"} on file.
          </>
        }
      />

      <div className="mx-auto max-w-7xl px-5 py-10 space-y-3 *:max-w-3xl">
        {entries.length === 0 ? (
          <div className="border-t-2 border-ink pt-4 pb-5">
            <p className="text-sm text-text-muted">The bridge is quiet. For now.</p>
          </div>
        ) : (
          entries.map((e, i) => {
            const badge = CANON_BADGE[e.canonStatus] ?? CANON_BADGE.speculative;
            return (
              <Link
                key={e.slug}
                href={`/lore/${e.slug}`}
                className="border-t-2 border-ink pt-4 pb-5 group block"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 space-y-1.5">
                    <p className="font-mono text-[12px] uppercase text-accent-cyan">
                      Specimen {i + 1}
                    </p>
                    <h2 className="font-display text-[34px] font-bold transition-colors text-ink group-hover:text-evidence">
                      {e.title}
                    </h2>
                    {e.summary && (
                      <p className="text-xs text-text-muted leading-relaxed line-clamp-3">{e.summary}</p>
                    )}
                  </div>
                  <span className="rounded-md bg-elevated px-2 py-0.5 text-[15px] font-semibold text-ink first-letter:uppercase flex-shrink-0">
                    {badge.label}
                  </span>
                </div>
              </Link>
            );
          })
        )}

        <div className="pt-6">
          <Link href="/fun" className="font-mono text-[12px] text-text-muted hover:text-accent-violet-text transition-colors underline underline-offset-4">
            ← The Fun Wing
          </Link>
        </div>
      </div>
    </div>
  );
}
