import Link from "next/link";
import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { NOT_REMOVED_LORE } from "@/lib/lore/removed-lore";
import { PageHero } from "@/components/ui/page-hero";

export const revalidate = 600;

export const metadata: Metadata = {
  alternates: { canonical: "/bestiary" },
  title: "The Bestiary — CultCodex",
  description:
    "A field guide to the creatures, characters, and cosmic entities the Cult of Psyche has summoned into being — from Satan's ex-wife to the Conspiring Goats.",
};

const BESTIARY_CATEGORIES = [
  "character", "cosmology", "mythology", "creature",
  "animal spirit", "deity", "goddess",
];

// A stable glyph per entity, chosen by title so it doesn't flicker on reload.
const GLYPHS = ["ψ", "☉", "☾", "✦", "⚸", "☿", "♄", "⛧", "◈", "☖", "✧", "❖"];
function glyphFor(title: string): string {
  let h = 0;
  for (let i = 0; i < title.length; i++) h = (h * 31 + title.charCodeAt(i)) >>> 0;
  return GLYPHS[h % GLYPHS.length];
}

export default async function BestiaryPage() {
  const beasts = await prisma.loreEntry
    .findMany({
      where: { ...NOT_REMOVED_LORE, canonStatus: "humorous", category: { in: BESTIARY_CATEGORIES } },
      select: { title: true, slug: true, summary: true, category: true },
      orderBy: { title: "asc" },
      take: 200,
    })
    .catch(() => []);

  return (
    <div className="min-h-screen bg-void">
      <PageHero
        tone="myth"
        title="The Bestiary"
        cards={["stream-pierana", "stream-thing", "stream-vampire"]}
        subtitle={
          <>
            A field guide to the creatures, characters, and cosmic entities the
            Cult of Psyche has summoned into being — some invited, most not.
            Approach each entry with the respect owed to a thing that may be
            listening.{" "}
            <span className="mt-2 block text-lg">{beasts.length} entit{beasts.length === 1 ? "y" : "ies"} catalogued</span>
          </>
        }
      />

      <div className="mx-auto max-w-7xl px-5 py-10">
        {beasts.length === 0 ? (
          <div className="border-t-2 border-ink pt-4 pb-5">
            <p className="text-sm text-text-muted">The menagerie is, for the moment, empty. Or hiding.</p>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {beasts.map((b) => (
              <Link
                key={b.slug}
                href={`/lore/${b.slug}`}
                className="border-t-2 border-ink pt-4 pb-5 group flex flex-col"
              >
                <div className="flex items-center justify-between">
                  <span className="text-2xl text-accent-violet-text group-hover:text-accent-violet-text transition-colors" aria-hidden>
                    {glyphFor(b.title)}
                  </span>
                  <span className="font-mono text-[12px] uppercase text-text-muted">
                    {b.category}
                  </span>
                </div>
                <h2 className="mt-2 font-display text-[34px] font-bold transition-colors text-ink group-hover:text-evidence">
                  {b.title}
                </h2>
                {b.summary && (
                  <p className="mt-1 text-[12px] text-text-muted leading-relaxed line-clamp-3">
                    {b.summary}
                  </p>
                )}
              </Link>
            ))}
          </div>
        )}

        <div className="pt-8">
          <Link href="/fun" className="font-mono text-[12px] text-text-muted hover:text-accent-violet-text transition-colors underline underline-offset-4">
            ← The Fun Wing
          </Link>
        </div>
      </div>
    </div>
  );
}
