import Link from "next/link";
import type { Metadata } from "next";
import { getLoreEntries, getLoreCount } from "@/lib/queries/lore";
import { getFeuds } from "@/lib/queries/feuds";
import { PageHero } from "@/components/ui/page-hero";

export const revalidate = 600;

export const metadata: Metadata = {
  alternates: { canonical: "/drama" },
  title: "The Drama Files — CultCodex",
  description:
    "Official case files on the least dignified moments in Cult of Psyche history. Every feud, meltdown, and chat catastrophe — catalogued with the seriousness it does not deserve.",
};

const SEVERITY_LABELS = [
  "MILD DISTURBANCE",
  "ELEVATED NONSENSE",
  "FULL POLTERGEIST",
];

function severityFor(index: number): string {
  return SEVERITY_LABELS[index % SEVERITY_LABELS.length];
}

export default async function DramaPage() {
  // Prerendering runs without a database, so a query rejection must degrade
  // to the empty state below rather than failing the whole build.
  const [entries, total, feuds] = await Promise.all([
    getLoreEntries({ category: "drama", take: 100 }).catch(() => []),
    getLoreCount({ category: "drama" }).catch(() => 0),
    getFeuds(5).catch(() => []),
  ]);

  return (
    <div className="min-h-screen bg-void">
      <PageHero
        tone="play"
        title="The Drama Files"
        subtitle={
          <>
            A solemn record of the least dignified moments in the archive.
            Feuds, meltdowns, chat catastrophes — preserved here with the
            bureaucratic seriousness they absolutely do not deserve.{" "}
            <span className="mt-2 block text-lg">{total} incident{total === 1 ? "" : "s"} on file · the Codex forgives nothing</span>
          </>
        }
      />

      <div className="mx-auto max-w-7xl px-5 py-10 space-y-4 *:max-w-3xl">
        {feuds.length > 0 && (
          <section className="rounded-[20px] bg-press-pale p-6 sm:p-8 mb-8">
            <div className="flex items-baseline justify-between gap-4">
              <h2 className="text-[34px] text-ink">Active feuds</h2>
<Link href="/drama/feuds" className="font-mono text-[12px] text-text-muted hover:text-red-300 transition-colors underline underline-offset-4">
                All feuds
              </Link>
            </div>
            <ul className="mt-3 divide-y divide-red-500/10">
              {feuds.map((f) => (
                <li key={f.slug}>
                  <Link href={`/drama/feuds/${f.slug}`} className="group flex items-center justify-between gap-3 py-2">
                    <span className="font-display text-xl font-bold text-text-primary group-hover:text-red-300 transition-colors">
                      {f.people[0].displayName} <span className="text-red-400">vs</span> {f.people[1].displayName}
                    </span>
                    <span className="flex-shrink-0 font-mono text-[12px] text-text-muted">{f.events} beats</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
        {entries.length === 0 ? (
          <div className="border-t-2 border-ink pt-4 pb-5 space-y-3">
            <p className="text-xl font-bold text-ink">No incidents declassified</p>
          <p className="text-sm text-text-muted max-w-sm leading-relaxed">
              The first case files are being prepared by the Department of
              Regrettable Events. Check back — the chat always provides.
            </p>
          </div>
        ) : (
          entries.map((entry, i) => (
            <Link
              key={entry.slug}
              href={`/lore/${entry.slug}`}
              className="border-t-2 border-ink pt-4 pb-5 group block"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 space-y-1.5">
                  <p className="font-mono text-[12px] uppercase text-red-400">
                    CASE №{String(i + 1).padStart(3, "0")} · SEVERITY: {severityFor(i)}
                  </p>
                  <h2 className="font-display text-[34px] font-bold transition-colors text-ink group-hover:text-evidence">
                    {entry.title}
                  </h2>
                  {entry.summary && (
                    <p className="text-xs text-text-muted leading-relaxed line-clamp-3">
                      {entry.summary}
                    </p>
                  )}
                </div>
                <span className="flex-shrink-0 font-mono text-[12px] text-text-muted group-hover:text-red-400/70 transition-colors">
                  OPEN FILE
                </span>
              </div>
            </Link>
          ))
        )}

        <div className="pt-6">
          <Link
            href="/fun"
            className="font-mono text-[12px] text-text-muted hover:text-accent-violet-text transition-colors underline underline-offset-4"
          >
            ← Return to the Fun Wing
          </Link>
        </div>
      </div>
    </div>
  );
}
