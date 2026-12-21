/**
 * Compact calendar dates for the redesign's date columns ("Dec 19").
 * Always UTC, for the hydration reason given in ./date.ts. The year is
 * returned separately so lists can print it small when it is not this year.
 */
export function shortDate(
  date: Date | string | null | undefined,
  now: Date = new Date(),
): { day: string; year: string | null } | null {
  if (!date) return null;
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return null;
  const day = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" }).format(d);
  const year = d.getUTCFullYear() === now.getUTCFullYear() ? null : String(d.getUTCFullYear());
  return { day, year };
}

/** "45 min" or "1 h 2 min" from the stored "H:MM:SS" / "MM:SS" duration. */
export function durationWords(duration: string | null | undefined): string | null {
  if (!duration) return null;
  const parts = duration.split(":").map((p) => Number(p));
  if (parts.some((n) => !Number.isFinite(n))) return null;
  const [h, m] = parts.length === 3 ? [parts[0], parts[1]] : parts.length === 2 ? [0, parts[0]] : [0, 0];
  if (h === 0 && m === 0) return null;
  return h > 0 ? `${h} h ${m} min` : `${m} min`;
}
