import Link from "next/link";
import { formatDuration } from "@/lib/format/duration";

interface EpisodeRowProps {
  episode: {
    slug: string;
    title: string;
    airDate: Date | null;
    duration?: string | null;
    segmentCount?: number;
  };
  /** Second line under the title. */
  children?: React.ReactNode;
  /** Replaces the plain title, for highlighted search matches. */
  title?: React.ReactNode;
  size?: "md" | "lg";
}

const monthDay = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

/** One episode as a line in a list: date, title, length and transcript state. */
export function EpisodeRow({ episode, children, title, size = "md" }: EpisodeRowProps) {
  const { airDate } = episode;
  const year = airDate?.getUTCFullYear();
  const length = formatDuration(episode.duration);
  const meta = [
    length !== "—" ? length : null,
    episode.segmentCount === undefined ? null : episode.segmentCount > 0 ? "full transcript" : "transcript pending",
  ].filter(Boolean);
  const big = size === "lg";

  return (
    <Link
      href={`/episodes/${episode.slug}`}
      className="group flex flex-wrap items-baseline gap-x-7 gap-y-1 border-b border-line-strong py-4"
    >
      <span className={`font-gothic font-semibold leading-none text-press-red ${big ? "w-32 text-[44px]" : "w-24 text-[32px]"}`}>
        {airDate ? <time dateTime={airDate.toISOString()}>{monthDay.format(airDate)}</time> : "Undated"}
        {year !== undefined && year !== new Date().getUTCFullYear() && (
          <span className="mt-1 block font-sans text-base font-medium text-ink-2">{year}</span>
        )}
      </span>
      <span className="min-w-0 flex-1 basis-60">
        <span className={`block break-words font-semibold leading-tight group-hover:text-evidence ${big ? "text-2xl" : "text-xl"}`}>
          {title ?? episode.title}
        </span>
        {children && <span className="mt-1.5 block text-[17px] leading-normal text-ink-2">{children}</span>}
      </span>
      {meta.length > 0 && <span className="text-[17px] text-ink-2 first-letter:uppercase">{meta.join(", ")}</span>}
    </Link>
  );
}
