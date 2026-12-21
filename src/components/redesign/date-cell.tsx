import { shortDate } from "@/lib/format/short-date";

/** The red display date at the start of a list row; the year is added when it isn't this year. */
export function DateCell({ date, now }: { date: Date | string | null | undefined; now?: Date }) {
  const d = shortDate(date, now);
  return (
    <span className="cx-row-date">
      {d ? d.day : "Undated"}
      {d?.year ? (
        <span style={{ display: "block", fontFamily: "var(--cx-font-body)", fontSize: 16, fontWeight: 600, color: "var(--cx-muted)", marginTop: 4 }}>
          {d.year}
        </span>
      ) : null}
    </span>
  );
}
