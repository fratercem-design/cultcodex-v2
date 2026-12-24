import Link from "next/link";
import { formatDate } from "@/lib/format/date";
import { formatDuration } from "@/lib/format/duration";

interface EpisodeHeroProps {
  title: string;
  subtitle: string;
  episodeNumber?: number | null;
  airDate: Date | null;
  duration: string | null;
  contentType: string;
  series?: { title: string; slug: string } | null;
  era?: { id: string; label: string } | null;
}

export function EpisodeHero({
  title,
  subtitle,
  episodeNumber,
  airDate,
  duration,
  contentType,
  series,
  era,
}: EpisodeHeroProps) {
  const length = formatDuration(duration);
  const facts = [
    episodeNumber ? `no. ${episodeNumber}` : null,
    airDate ? formatDate(airDate) : null,
    contentType !== "original" ? contentType : null,
    length !== "—" ? length : null,
  ].filter(Boolean);

  return (
    <header className="mx-auto max-w-7xl px-5 pt-10">
      <p className="text-lg">
        <Link href="/episodes" className="press-link font-semibold">
          Episodes
        </Link>
        {facts.length > 0 && `, ${facts.join(", ")}`}
        {series && (
          <>
            . Part of{" "}
            <Link href={`/series/${series.slug}`} className="press-link font-semibold">
              {series.title}
            </Link>
          </>
        )}
        {era && (
          <>
            . From{" "}
            <Link href={`/eras/${era.id}`} className="press-link font-semibold">
              {era.label}
            </Link>
          </>
        )}
      </p>
      <h1 className="mt-4 break-words text-[clamp(44px,6.4vw,88px)]">{title}</h1>
      {subtitle && <p className="mt-5 max-w-[68ch] text-xl leading-normal text-ink-2">{subtitle}</p>}
    </header>
  );
}
