"use client";

import { useId, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { cardArtUrl } from "@/lib/card-art";

export interface RegularRow {
  slug: string;
  name: string;
  appearances: number;
  /** The painted card made about them, if there is one. */
  cardSlug?: string;
}

/**
 * "Regulars, by appearances" with the canvas's name filter. The whole list is
 * server-rendered; typing only hides rows that don't match.
 */
export function RegularsList({ rows, totalPeople }: { rows: RegularRow[]; totalPeople: string }) {
  const [term, setTerm] = useState("");
  const inputId = useId();
  const max = Math.max(1, ...rows.map((r) => r.appearances));
  const k = term.trim().toLowerCase();
  const shown = k ? rows.filter((r) => r.name.toLowerCase().includes(k)) : rows;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 8, maxWidth: 420 }}>
        <label htmlFor={inputId} className="cx-label">Find a regular by name</label>
        <input
          id={inputId}
          type="search"
          value={term}
          onChange={(e) => setTerm(e.target.value)}
          placeholder={rows[1] ? `Try ${rows[1].name.split(" ")[0]}` : "A name"}
          className="cx-input cx-input-md"
          autoComplete="off"
        />
      </div>
      <div className="cx-rows">
        {shown.map((r) => (
          <Link key={r.slug} href={`/people/${r.slug}`} className="cx-bar-row">
            <span className="cx-bar-name">
              {r.name}
              {r.cardSlug ? <Image src={cardArtUrl(r.cardSlug)} alt="" width={96} height={96} sizes="48px" className="cx-bar-thumb" /> : null}
            </span>
            <span className="cx-bar-track" aria-hidden="true">
              <span className="cx-bar" style={{ width: `${(r.appearances / max) * 100}%` }} />
            </span>
            <span className="cx-bar-n">
              {r.appearances}
              <span className="sr-only"> appearances</span>
            </span>
          </Link>
        ))}
        {shown.length === 0 && (
          <p style={{ margin: 0, padding: "20px 0", fontSize: 18 }}>
            No regular by that name.{" "}
            <Link href={`/search?q=${encodeURIComponent(term.trim())}&type=people`} style={{ fontWeight: 600, textUnderlineOffset: 4 }}>
              Search all {totalPeople} people
            </Link>
          </p>
        )}
      </div>
    </div>
  );
}
