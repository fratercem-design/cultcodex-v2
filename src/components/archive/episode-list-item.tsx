import { trustedSummary } from "@/lib/format/speculative-summary";
import Link from "next/link";
import Image from "next/image";
import { formatDate } from "@/lib/format/date";
import { TranscriptBadge } from "@/components/ui/transcript-badge";

interface EpisodeListItemProps {
  slug: string;
  title: string;
  episodeNumber?: number | null;
  airDate?: Date | null;
  summaryShort?: string | null;
  thumbnailUrl?: string | null;
  segmentCount?: number;
  /**
   * Heading level for the item title. Defaults to 2, which is correct on the
   * archive index where these sit directly under the page `<h1>`. Pass 3 when
   * the list is nested inside a titled section — otherwise each item outranks
   * the section heading that contains it.
   */
  headingLevel?: 2 | 3 | 4;
}

export function EpisodeListItem({
  slug,
  title,
  episodeNumber,
  airDate,
  summaryShort,
  thumbnailUrl,
  segmentCount,
  headingLevel = 2,
}: EpisodeListItemProps) {
  const Heading = `h${headingLevel}` as "h2" | "h3" | "h4";
  const epNum = episodeNumber
    ? `EP.${String(episodeNumber).padStart(3, "0")}`
    : null;

  return (
    <Link
      href={`/episodes/${slug}`}
      className="group flex items-start gap-4 border-b border-line-strong py-4"
    >
      {/* 16:9 thumbnail */}
      <div className="relative h-[47px] w-[84px] flex-shrink-0 overflow-hidden rounded-md bg-press-pale">
        {thumbnailUrl && (
          <Image
            src={thumbnailUrl}
            alt=""
            fill
            unoptimized
            sizes="84px"
            className="object-cover"
          />
        )}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2 mb-0.5">
          {epNum && (
            <span className="text-base font-bold text-accent-gold-text">
              {epNum}
            </span>
          )}
          {epNum && airDate && (
            <span className="text-text-muted" aria-hidden="true">·</span>
          )}
          {airDate && (
            <time dateTime={airDate.toISOString()} className="text-base text-ink-2">
              {formatDate(airDate)}
            </time>
          )}
          {segmentCount !== undefined && (
            <TranscriptBadge segmentCount={segmentCount} />
          )}
        </div>
        <Heading className="line-clamp-2 font-sans text-lg font-semibold leading-tight group-hover:text-evidence">
          {title}
        </Heading>
        {trustedSummary(summaryShort) && (
          <p className="mt-1 line-clamp-2 text-base leading-snug text-ink-2">
            {trustedSummary(summaryShort)}
          </p>
        )}
      </div>
    </Link>
  );
}
