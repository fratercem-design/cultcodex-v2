import { describe, expect, it } from "vitest";
import { cardLore } from "../lore";
import { ARCHIVE_LORE_1 } from "../lore/archive-1";
import { ARCHIVE_LORE_2 } from "../lore/archive-2";
import { PANEL } from "../panel";
import { STREAMER } from "../streamer";
import { SPECIAL_EDITIONS } from "../special-editions";
import { currentSeason } from "../codex/catalog";
import { ALL_TAROT_CARDS } from "../tarot-data";

describe("card lore", () => {
  const archive = [...Object.keys(ARCHIVE_LORE_1), ...Object.keys(ARCHIVE_LORE_2)];

  it("has a paragraph for every card in every set", () => {
    expect(archive).toHaveLength(204);
    const slugs = [...PANEL, ...STREAMER, ...SPECIAL_EDITIONS, ...currentSeason().cards].map((c) => c.slug).concat(archive);
    for (const slug of slugs) expect(cardLore(slug)?.length ?? 0, slug).toBeGreaterThan(100);
  });

  it("never repeats a paragraph", () => {
    const all = [...PANEL, ...STREAMER, ...SPECIAL_EDITIONS, ...currentSeason().cards].map((c) => c.slug).concat(archive).map(cardLore);
    expect(new Set(all).size).toBe(all.length);
  });

  it("leaves tarot cards to their own flavour text, which is already a paragraph", () => {
    for (const c of ALL_TAROT_CARDS) {
      expect(cardLore(c.slug), c.slug).toBeUndefined();
      expect(c.flavourText.length, c.slug).toBeGreaterThan(100);
    }
  });
});
