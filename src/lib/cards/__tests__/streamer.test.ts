import fs from "fs";
import path from "path";
import { describe, expect, it } from "vitest";
import { PANEL, panelStats } from "../panel";
import { STREAMER, STREAMER_PACK, streamerCard } from "../streamer";
import { composeDivination } from "../card-divination";

describe("Chat Relics", () => {
  it("has 180 distinct cards that never clash with The Panel", () => {
    expect(STREAMER).toHaveLength(180);
    const slugs = [...STREAMER, ...PANEL].map((c) => c.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const c of STREAMER) expect(c.slug.startsWith("stream-"), c.slug).toBe(true);
  });

  it("gives every card its joke, its lore and two abilities", () => {
    for (const c of STREAMER) {
      for (const v of [c.title, c.subtitle, c.flavourText, c.lore, ...c.abilities]) expect(v.trim(), c.slug).not.toBe("");
      expect(c.lore, c.slug).not.toBe(c.flavourText);
    }
  });

  it("has a painting on disk for every card in both character sets", () => {
    for (const c of [...STREAMER, ...PANEL]) {
      expect(fs.existsSync(path.join(process.cwd(), "public", "cards", "art", `${c.slug}.webp`)), c.slug).toBe(true);
    }
  });

  it("only gives the pack odds on rarities the set has, so pulls never fall back to other cards", () => {
    const has = new Set(STREAMER.map((c) => c.rarity));
    const w = STREAMER_PACK.weights;
    const odds: Record<string, number> = {
      STATIC: w.weightStatic, SIGNAL: w.weightSignal, TRANSMISSION: w.weightTransmission, ANOMALY: w.weightAnomaly,
      ORACLE: w.weightOracle, LEGENDARY: w.weightLegendary, MYTHIC: w.weightMythic, FORBIDDEN: w.weightForbidden,
    };
    for (const [rarity, weight] of Object.entries(odds)) expect(weight > 0, rarity).toBe(has.has(rarity as never));
    expect(Object.values(odds).reduce((a, b) => a + b, 0)).toBe(100);
    expect(has.has(STREAMER_PACK.guaranteeRarity)).toBe(true);
  });

  it("composes stats and a reading meaning for every card", () => {
    for (const c of STREAMER) {
      for (const s of panelStats(c)) {
        expect(s).toBeGreaterThanOrEqual(46);
        expect(s).toBeLessThan(100);
      }
      const d = composeDivination({ ...c, abilities: [...c.abilities] });
      expect(d.upright).toContain(c.flavourText);
      expect(d.strength).toBeGreaterThan(0);
    }
  });

  it("looks cards up by slug", () => {
    expect(streamerCard("stream-joe")?.title).toBe("Go-To-Sleep Joe");
    expect(streamerCard("panel-gotti")).toBeUndefined();
  });
});
