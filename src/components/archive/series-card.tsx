import Link from "next/link";
import { StatusBadge } from "@/components/ui/status-badge";
import type { SeriesWithCount } from "@/lib/queries/series";

interface SeriesCardProps {
  series: SeriesWithCount;
}

const typeVariant: Record<string, "green" | "purple" | "gold" | "muted"> = {
  panel: "green",
  tarot: "purple",
  story: "gold",
  music_video: "purple",
  documentary: "green",
  other: "muted",
};

export function SeriesCard({ series }: SeriesCardProps) {
  return (
    <Link
      href={`/series/${series.slug}`}
      className="border-t-2 border-ink pt-4 pb-5 group flex items-start gap-3"
    >
      {series.coverImageUrl ? (
        <img
          src={series.coverImageUrl}
          alt={`Cover for ${series.title}`}
          className="h-16 w-16 flex-shrink-0 rounded object-cover"
        />
      ) : (
        <div className="flex h-16 w-16 flex-shrink-0 items-center justify-center rounded text-2xl">
          📚
        </div>
      )}
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2 mb-1">
          {/* Only show type badge when it's a meaningful category (not "other") */}
          {series.type !== "other" && (
            <StatusBadge
              label={series.type.replace("_", " ")}
              variant={typeVariant[series.type] ?? "muted"}
            />
          )}
          <span className="font-mono text-[12px] text-text-muted">
            {series._count.episodes} episode{series._count.episodes !== 1 ? "s" : ""}
          </span>
        </div>
        <h3 className="font-sans text-xl font-medium transition-colors text-ink group-hover:text-evidence">
          {series.title}
        </h3>
        {series.description && (
          <p className="mt-1 text-xs text-text-muted line-clamp-2">
            {series.description}
          </p>
        )}
      </div>
    </Link>
  );
}
