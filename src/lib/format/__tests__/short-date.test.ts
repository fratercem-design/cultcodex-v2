import { describe, it, expect } from "vitest";
import { shortDate, durationWords } from "../short-date";

describe("shortDate", () => {
  const now = new Date("2026-12-21T12:00:00Z");

  it("drops the year for this year's dates", () => {
    expect(shortDate(new Date("2026-12-19T04:00:00Z"), now)).toEqual({ day: "Dec 19", year: null });
  });

  it("keeps the year for earlier years", () => {
    expect(shortDate("2025-05-13T00:00:00Z", now)).toEqual({ day: "May 13", year: "2025" });
  });

  it("reads the calendar day in UTC, not the runtime zone", () => {
    expect(shortDate("2026-01-01T00:00:00Z", now)?.day).toBe("Jan 1");
  });

  it("returns null for a missing or invalid date", () => {
    expect(shortDate(null, now)).toBeNull();
    expect(shortDate("not a date", now)).toBeNull();
  });
});

describe("durationWords", () => {
  it("formats minutes and hours", () => {
    expect(durationWords("45:12")).toBe("45 min");
    expect(durationWords("1:02:00")).toBe("1 h 2 min");
  });

  it("returns null for empty, zero or malformed durations", () => {
    expect(durationWords(null)).toBeNull();
    expect(durationWords("0:00")).toBeNull();
    expect(durationWords("abc")).toBeNull();
  });
});
