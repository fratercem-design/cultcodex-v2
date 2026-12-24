import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { PANEL } from "@/lib/cards/panel";
import { cardsForPerson } from "@/lib/cards/person-cards";
import { STREAMER } from "@/lib/cards/streamer";
import { cardArtUrl, cardsForHeader, SECTION_CARDS } from "@/lib/card-art";
import { SECTION_HEADERS } from "@/lib/section-headers";

const known = new Set([...PANEL, ...STREAMER].map((c) => c.slug));

describe("card art across the site", () => {
  it("uses only real cards that have a painting", () => {
    for (const slug of Object.values(SECTION_CARDS).flat()) {
      expect(known.has(slug), slug).toBe(true);
      expect(fs.existsSync(path.join(process.cwd(), "public", cardArtUrl(slug))), slug).toBe(true);
    }
  });

  it("gives every section header three cards, and one-off headers none", () => {
    for (const url of Object.values(SECTION_HEADERS)) expect(cardsForHeader(url)).toHaveLength(3);
    expect(cardsForHeader("/lore-header.jpg")).toEqual([]);
  });

  it("finds every card made about a person", () => {
    expect(cardsForPerson("nyx").map((c) => c.slug)).toEqual(["stream-nyx"]);
    expect(cardsForPerson("joker").map((c) => c.slug)).toEqual(["panel-joker", "stream-extendo"]);
    expect(cardsForPerson("nobody")).toEqual([]);
  });
});
