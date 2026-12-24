import Link from "next/link";
import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { NOT_REMOVED_LORE } from "@/lib/lore/removed-lore";
import { PageHero } from "@/components/ui/page-hero";

export const revalidate = 600;

export const metadata: Metadata = {
  alternates: { canonical: "/prophecies" },
  title: "The Prophecy Ledger — CultCodex",
  description:
    "Every prophecy the archive has recorded — fulfilled, pending, and disputed. The Codex makes no promises about timelines.",
};

const CANON_BADGE: Record<string, { label: string; cls: string }> = {
  canonical: { label: "CANON", cls: "border-accent-violet/40 text-accent-violet-text bg-accent-violet/10" },
  speculative: { label: "SPECULATIVE", cls: "border-accent-gold/40 text-accent-gold-text bg-accent-gold/10" },
  community_myth: { label: "COMMUNITY MYTH", cls: "border-accent-cyan/40 text-accent-cyan bg-accent-cyan/10" },
  disputed: { label: "DISPUTED", cls: "border-red-400/40 text-red-400 bg-red-500/10" },
  humorous: { label: "HUMOROUS", cls: "border-accent-gold/40 text-accent-gold-text bg-accent-gold/10" },
};

export default async function PropheciesPage() {
  const prophecies = await prisma.loreEntry
    .findMany({
      where: { ...NOT_REMOVED_LORE, category: "prophecy" },
      select: { title: true, slug: true, summary: true, canonStatus: true },
      orderBy: [{ canonStatus: "asc" }, { title: "asc" }],
      take: 200,
    })
    .catch(() => []);

  return (
    <div className="min-h-screen bg-void">
      <PageHero
        tone="myth"
        title="The Prophecy Ledger"
        cards={["stream-kittens", "stream-unicycle", "stream-threeam"]}
        subtitle={
          <>
            Every prophecy the archive has committed to the record — some
            fulfilled, some pending, some argued over to this day. The Codex
            files them all and makes no promises about timelines.{" "}
            <span className="mt-2 block text-lg">{prophecies.length} prophec{prophecies.length === 1 ? "y" : "ies"} on the ledger</span>
          </>
        }
      />

      <div className="mx-auto max-w-7xl px-5 py-10 space-y-3 *:max-w-3xl">
        {prophecies.length === 0 ? (
          <div className="border-t-2 border-ink pt-4 pb-5">
            <p className="text-sm text-text-muted">The future is, for now, unwritten.</p>
          </div>
        ) : (
          prophecies.map((p, i) => {
            const badge = CANON_BADGE[p.canonStatus] ?? CANON_BADGE.speculative;
            return (
              <Link
                key={p.slug}
                href={`/lore/${p.slug}`}
                className="border-t-2 border-ink pt-4 pb-5 group block"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 space-y-1.5">
                    <p className="font-mono text-[12px] uppercase text-accent-gold-text">
                      OMEN №{String(i + 1).padStart(3, "0")}
                    </p>
                    <h2 className="font-display text-[34px] font-bold transition-colors text-ink group-hover:text-evidence">
                      {p.title}
                    </h2>
                    {p.summary && (
                      <p className="text-xs text-text-muted leading-relaxed line-clamp-3">{p.summary}</p>
                    )}
                  </div>
                  <span
                    className="rounded-md bg-elevated px-2 py-0.5 text-[15px] font-semibold text-ink first-letter:uppercase flex-shrink-0"
                  >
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
