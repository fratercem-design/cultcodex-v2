"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { cardArtUrl } from "@/lib/card-art";

interface RegularsListProps {
  /** cardSlug is the painted card made about them, if there is one. */
  people: { slug: string; name: string; count: number; cardSlug?: string }[];
  totalPeople: number;
  /** False when the visitor picked another sort, so the heading stays true. */
  byAppearances: boolean;
}

const COLLAPSED = 12;

/** The recurring cast as a bar list, with a find-by-name box. */
export function RegularsList({ people, totalPeople, byAppearances }: RegularsListProps) {
  const [term, setTerm] = useState("");
  const [showAll, setShowAll] = useState(false);
  const wanted = term.trim().toLowerCase();
  const matches = people.filter((p) => p.name.toLowerCase().includes(wanted));
  const rows = wanted || showAll ? matches : matches.slice(0, COLLAPSED);
  const most = Math.max(1, ...people.map((p) => p.count));

  return (
    <section id="recurring" aria-labelledby="regulars-heading" className="min-w-0 flex-[2] basis-[520px] max-sm:basis-full">
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <h2 id="regulars-heading" className="text-[52px] leading-none">
          Regulars{byAppearances && ", by appearances"}
        </h2>
        <label className="grid flex-1 basis-60 gap-2 text-[17px] font-bold">
          Find a regular by name
          <input
            type="search"
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            className="press-field h-14 w-full text-[19px]"
          />
        </label>
      </div>
      <ul className="mt-5 border-t-3 border-ink">
        {rows.map((p) => (
          <li key={p.slug}>
            <Link
              href={`/people/${p.slug}`}
              className="group flex min-h-14 items-center gap-5 border-b border-line-strong py-2"
            >
              <span className="flex w-2/5 shrink-0 items-center gap-3 text-xl font-semibold leading-tight group-hover:text-evidence">
                <span className="min-w-0 break-words">{p.name}</span>
                {p.cardSlug && (
                  <Image src={cardArtUrl(p.cardSlug)} alt="" width={96} height={96} sizes="48px" className="h-11 w-11 shrink-0 rounded-lg border-2 border-press-ink object-cover" />
                )}
              </span>
              <span aria-hidden="true" className="min-w-0 flex-1">
                <span className="block h-4.5 min-w-1 rounded-[3px] bg-press-blue" style={{ width: `${(p.count / most) * 100}%` }} />
              </span>
              <span className="w-14 shrink-0 text-right font-gothic text-[32px] font-semibold leading-none">
                {p.count.toLocaleString("en-US")}
                <span className="sr-only"> appearances</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      {rows.length === 0 && (
        <p className="py-5 text-lg">
          No regular by that name.{" "}
          <Link href={`/search?q=${encodeURIComponent(term.trim())}&type=people`} className="press-link font-semibold">
            Search all {totalPeople.toLocaleString("en-US")} people
          </Link>
        </p>
      )}
      {!wanted && !showAll && matches.length > COLLAPSED && (
        <button type="button" onClick={() => setShowAll(true)} className="press-link mt-4 min-h-11 text-lg font-bold">
          Show all {matches.length} regulars
        </button>
      )}
    </section>
  );
}
