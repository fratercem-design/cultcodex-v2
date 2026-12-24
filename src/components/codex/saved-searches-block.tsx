import Link from "next/link";
import { listSavedSearches } from "@/lib/queries/saved-searches";
import { getEraById } from "@/lib/eras";
import { SavedSearchRunButton } from "./saved-search-run-button";

interface Props {
  userId: string;
  /** Max saved searches to show in the preview strip (rest visible via "View all") */
  limit?: number;
}

export async function SavedSearchesBlock({ userId, limit = 4 }: Props) {
  const all = await listSavedSearches(userId);
  const visible = all.slice(0, limit);

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <div className="space-y-1">
          <h2 className="font-display text-[34px] font-bold text-ink">
            Searches{" "}
            <span className="font-mono text-sm font-normal text-text-muted">
              · {all.length}
            </span>
          </h2>
        </div>
      </div>

      {all.length === 0 ? (
        <div className="border-t-2 border-ink pt-4 pb-5 space-y-3">
          <p className="text-sm text-text-muted">
            No saved searches yet. Save complex queries from <Link href="/search/deep" className="text-accent-violet-text underline underline-offset-4">Deep Search</Link> or the Oracle.
          </p>
          <Link
            href="/search/deep"
            className="press-btn press-btn-sm border-2 border-ink text-ink hover:bg-press-pale gap-2"
          >
            Open Deep Search
          </Link>
        </div>
      ) : (
        <ul className="grid gap-2 sm:grid-cols-2">
          {visible.map((s) => {
            const eraLabel = s.eraId ? getEraById(s.eraId)?.label : null;
            return (
              <li
                key={s.id}
                className="rounded-[20px] bg-press-pale p-6 sm:p-8 group flex items-start justify-between gap-3"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    {s.pinned && (
                      <span className="text-[12px] text-accent-violet-text" aria-label="Pinned">★</span>
                    )}
                    <span className="font-mono text-[12px] uppercase text-text-muted">
                      {s.kind}
                    </span>
                    {eraLabel && (
                      <span className="font-mono text-[12px] text-text-muted">
                        · {eraLabel}
                      </span>
                    )}
                  </div>
                  <p className="font-sans text-sm text-text-primary line-clamp-2">{s.label}</p>
                  {s.kind === "deep" && s.concepts.length > 0 && (
                    <p className="font-mono text-[12px] text-text-muted line-clamp-1">
                      {s.concepts.join(" × ")}
                    </p>
                  )}
                </div>
                <SavedSearchRunButton id={s.id} kind={s.kind} payload={{
                  query: s.query,
                  concepts: s.concepts,
                  thresholds: s.thresholds,
                  eraId: s.eraId,
                  personSlug: s.personSlug,
                  archetype: s.archetype,
                }} />
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
