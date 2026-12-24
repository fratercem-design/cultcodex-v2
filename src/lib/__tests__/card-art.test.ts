import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { PANEL } from "@/lib/cards/panel";
import { cardsForPerson } from "@/lib/cards/person-cards";
import { STREAMER } from "@/lib/cards/streamer";
import { cardArtUrl, SECTION_CARDS } from "@/lib/card-art";

const known = new Set([...PANEL, ...STREAMER].map((c) => c.slug));

describe("card art across the site", () => {
  it("uses only real cards that have a painting", () => {
    for (const slug of Object.values(SECTION_CARDS).flat()) {
      expect(known.has(slug), slug).toBe(true);
      expect(fs.existsSync(path.join(process.cwd(), "public", cardArtUrl(slug))), slug).toBe(true);
    }
  });

  it("finds every card made about a person", () => {
    expect(cardsForPerson("nyx").map((c) => c.slug)).toEqual(["stream-nyx"]);
    expect(cardsForPerson("joker").map((c) => c.slug)).toEqual(["panel-joker", "stream-extendo"]);
    expect(cardsForPerson("nobody")).toEqual([]);
  });
});
