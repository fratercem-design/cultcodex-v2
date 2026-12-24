import Link from "next/link";
import { StatusBadge } from "@/components/ui/status-badge";
import type { CanonStatus } from "@/generated/prisma/client";

interface LoreCardProps {
  lore: {
    title: string;
    slug: string;
    category: string | null;
    summary: string | null;
    canonStatus: CanonStatus;
    episodeCount?: number;
    personCount?: number;
  };
}

const canonVariant: Record<CanonStatus, "green" | "purple" | "gold" | "muted"> = {
  canonical: "gold",
  speculative: "purple",
  community_myth: "green",
  disputed: "muted",
  humorous: "muted",
};

export function LoreCard({ lore }: LoreCardProps) {
  return (
    <Link
      href={`/lore/${lore.slug}`}
      className="group block border-t-2 border-ink pb-6 pt-4"
    >
      <div className="flex items-start justify-between gap-2">
        <h3 className="text-xl font-bold group-hover:text-evidence">
          {lore.title}
        </h3>
        <StatusBadge
          label={lore.canonStatus.replace("_", " ")}
          variant={canonVariant[lore.canonStatus]}
        />
      </div>
      {lore.category && (
        <p className="mt-1 text-[17px] text-ink-2 first-letter:uppercase">
          {lore.category}
        </p>
      )}
      {lore.summary && (
        <p className="mt-2 line-clamp-3 text-[17px] leading-snug text-ink-2">
          {lore.summary}
        </p>
      )}
      {(lore.episodeCount != null && lore.episodeCount > 0) ||
       (lore.personCount != null && lore.personCount > 0) ? (
        <div className="mt-2 flex gap-4 text-base text-ink-2">
          {lore.episodeCount != null && lore.episodeCount > 0 && (
            <span>{lore.episodeCount} episode{lore.episodeCount !== 1 ? "s" : ""}</span>
          )}
          {lore.personCount != null && lore.personCount > 0 && (
            <span>{lore.personCount} {lore.personCount !== 1 ? "people" : "person"}</span>
          )}
        </div>
      ) : null}
    </Link>
  );
}
