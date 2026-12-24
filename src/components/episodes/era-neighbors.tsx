import Link from "next/link";
import { formatDate } from "@/lib/format/date";
import type { EraNeighborEpisode } from "@/lib/queries/episodes";

interface Props {
  previous: EraNeighborEpisode | null;
  next: EraNeighborEpisode | null;
}

/** The episodes that aired just before and after this one, within its era. */
export function EraNeighbors({ previous, next }: Props) {
  if (!previous && !next) return null;

  return (
    <nav aria-label="Nearby episodes" className="mt-12 grid gap-6 border-t-3 border-ink pt-7 sm:grid-cols-2">
      {previous && <Neighbor episode={previous} label="Earlier" />}
      {next && <Neighbor episode={next} label="Later" />}
    </nav>
  );
}

function Neighbor({ episode, label }: { episode: EraNeighborEpisode; label: string }) {
  return (
    <Link href={`/episodes/${episode.slug}`} className="group block">
      <span className="block text-[17px]">
        {label}, {formatDate(episode.airDate)}
      </span>
      <span className="mt-1.5 block text-[23px] font-semibold leading-tight group-hover:text-evidence">{episode.title}</span>
    </Link>
  );
}
