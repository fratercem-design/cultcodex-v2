import Link from "next/link";

interface EpisodeCalendarProps {
  /** "2026-12" */
  month: string;
  /** Episodes per day of the month. */
  counts: Map<number, number>;
  /** "2026-12-19" */
  selectedDay?: string;
  /** Link for a day; undefined clears the picked day. */
  dayHref: (day: string | undefined) => string;
  earlierHref: string | null;
  laterHref: string | null;
}

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const MAX_DOTS = 4;

/** One month of the archive. A white day has episodes; its dots count them. */
export function EpisodeCalendar({ month, counts, selectedDay, dayHref, earlierHref, laterHref }: EpisodeCalendarProps) {
  const start = new Date(`${month}-01T00:00:00Z`);
  const daysInMonth = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + 1, 0)).getUTCDate();
  const monthName = start.toLocaleDateString("en-US", { month: "long", timeZone: "UTC" });

  return (
    <section
      aria-label="Calendar"
      className="on-dark min-w-0 flex-1 basis-[340px] rounded-[20px] bg-press-blue p-4 text-white sm:p-7 lg:sticky lg:top-6"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <h2 className="text-[40px] leading-none">
          {monthName} {start.getUTCFullYear()}
        </h2>
        <nav aria-label="Change month" className="flex gap-4 text-[17px] font-semibold">
          {earlierHref && (
            <Link href={earlierHref} className="inline-flex min-h-11 items-center underline underline-offset-4">
              Earlier
            </Link>
          )}
          {laterHref && (
            <Link href={laterHref} className="inline-flex min-h-11 items-center underline underline-offset-4">
              Later
            </Link>
          )}
        </nav>
      </div>
      <div className="mt-3 grid grid-cols-7 gap-1.5 text-center">
        {WEEKDAYS.map((d) => (
          <span key={d} aria-hidden="true" className="text-base font-semibold">
            {d}
          </span>
        ))}
        {Array.from({ length: daysInMonth }, (_, i) => {
          const n = i + 1;
          const count = counts.get(n) ?? 0;
          const day = `${month}-${String(n).padStart(2, "0")}`;
          const picked = day === selectedDay;
          const cell = "flex h-16 flex-col items-center justify-center gap-1.5 rounded-[10px] font-gothic text-[28px] font-semibold leading-none";
          const column = n === 1 ? { gridColumnStart: start.getUTCDay() + 1 } : undefined;
          if (count === 0) {
            return (
              <span key={n} style={column} className={`${cell} bg-[#1c369e]`}>
                {n}
              </span>
            );
          }
          return (
            <Link
              key={n}
              href={dayHref(picked ? undefined : day)}
              scroll={false}
              style={column}
              aria-current={picked ? "date" : undefined}
              aria-label={`${monthName} ${n}, ${count} ${count === 1 ? "episode" : "episodes"}`}
              className={`${cell} text-press-ink hover:bg-press-yellow ${picked ? "bg-press-yellow" : "bg-white"}`}
            >
              {n}
              <span aria-hidden="true" className="flex gap-[3px]">
                {Array.from({ length: Math.min(count, MAX_DOTS) }, (_, k) => (
                  <span key={k} className="h-1.5 w-1.5 rounded-full bg-press-ink" />
                ))}
              </span>
            </Link>
          );
        })}
      </div>
      <p className="mt-4 text-[17px] leading-normal">One dot is one episode that day, up to {MAX_DOTS}.</p>
    </section>
  );
}
