import Link from "next/link";
import { formatSeconds } from "@/lib/format/duration";
import { momentPath } from "@/lib/format/moment";
import { monthDayLabel, type MonthDay, type OnThisDayEpisode } from "@/lib/queries/on-this-day";

/** Homepage strip: up to three past streams from today's date, quoted ones first. */
export function OnThisDayStrip({ day, episodes }: { day: MonthDay; episodes: OnThisDayEpisode[] }) {
  if (episodes.length === 0) return null;
  const quoted = episodes.filter((ep) => ep.quote);
  const shown = (quoted.length > 0 ? quoted : episodes).slice(0, 3);
  return (
    <section aria-labelledby="on-this-day-heading" className="mx-auto max-w-7xl px-5 pt-22">
      <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2">
        <h2 id="on-this-day-heading" className="heading-2">
          {quoted.length > 0 ? "Said" : "Aired"} on {monthDayLabel(day)}
        </h2>
        <Link href="/on-this-day" className="press-link text-lg font-bold">
          {episodes.length > shown.length ? `All ${episodes.length} from this day` : "More from this day"}
        </Link>
      </div>
      <ul className="mt-9 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((ep) => (
          <li key={ep.id}>
            {ep.quote ? (
              <figure>
                <blockquote className="line-clamp-6 text-balance font-gothic text-4xl font-medium leading-[1.08]">
                  “{ep.quote.text}”
                </blockquote>
                <figcaption className="mt-4 text-[17px] leading-normal">
                  {ep.quote.speaker ?? "Unknown speaker"}, {ep.airDate.getUTCFullYear()}.{" "}
                  <Link href={momentPath(ep.slug, ep.quote.timestampSeconds)} className="press-link font-semibold">
                    {ep.title}
                    {ep.quote.timestampSeconds != null && `, at ${formatSeconds(ep.quote.timestampSeconds)}`}
                  </Link>
                </figcaption>
              </figure>
            ) : (
              <>
                <p className="font-gothic text-4xl font-semibold text-press-red">{ep.airDate.getUTCFullYear()}</p>
                <Link href={`/episodes/${ep.slug}`} className="press-link mt-2 block text-xl font-semibold">
                  {ep.title}
                </Link>
              </>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
