/**
 * Seed Chat Relics: 180 parody cards, the "chat-relics" set, and the Chat Relics Pack
 * (sold in the store for the current season, pool = these 180 only). Each card
 * also gets a reading meaning, so it can be drawn in Archive and Hybrid
 * readings. Idempotent.
 *   npx tsx scripts/cards/seed-streamer.ts [--dry-run]
 */
import fs from "fs";
import path from "path";
import { getPrisma, disconnect } from "../ingest/lib";
import { panelStats } from "../../src/lib/cards/panel";
import { STREAMER, STREAMER_PACK, STREAMER_SET } from "../../src/lib/cards/streamer";
import { composeDivination } from "../../src/lib/cards/card-divination";
import { currentSeason } from "../../src/lib/cards/codex/catalog";

async function main() {
  const dryRun = process.argv.includes("--dry-run");
  console.log(`${STREAMER.length} Chat Relics cards${dryRun ? " (dry run)" : ""}`);
  if (dryRun) {
    for (const c of STREAMER) console.log(`  ${c.slug} · ${c.title}, ${c.subtitle} · ${c.rarity}`);
    return;
  }
  const prisma = getPrisma();

  const set = await prisma.cardSet.upsert({
    where: { slug: STREAMER_SET.slug },
    update: { name: STREAMER_SET.name, description: STREAMER_SET.description, setType: "streamer" },
    create: { slug: STREAMER_SET.slug, name: STREAMER_SET.name, description: STREAMER_SET.description, setType: "streamer", sortOrder: 3 },
  });

  const { weights, ...packFields } = STREAMER_PACK;
  const pack = await prisma.cardPack.upsert({
    where: { slug: STREAMER_PACK.slug },
    update: { ...packFields, ...weights, season: currentSeason().number, isAvailable: true },
    create: { ...packFields, ...weights, season: currentSeason().number, isAvailable: true },
  });

  let created = 0, updated = 0;
  for (const [i, c] of STREAMER.entries()) {
    const [statA, statB, statC] = panelStats(c);
    const d = composeDivination({ ...c, abilities: [...c.abilities] });
    // Painted art wins once it exists; until then the card draws its procedural scene.
    const painted = fs.existsSync(path.join(process.cwd(), "public", "cards", "art", `${c.slug}.webp`));
    const data = {
      title: c.title, subtitle: c.subtitle, flavourText: c.flavourText, cardType: c.cardType, rarity: c.rarity,
      abilities: [...c.abilities], statA, statB, statC, collectorNo: i + 1, season: 0,
      artUrl: painted ? `/cards/art/${c.slug}.webp` : null,
      obtainMethod: "pack", sourceType: "streamer", isActive: true,
      uprightMeaning: d.upright, reversedMeaning: d.reversed, element: d.element, planet: d.planet,
      archetype: d.archetype, shadowAspect: d.shadowAspect, advice: d.advice, oraclePrompt: d.oraclePrompt,
      divinationKeywords: d.keywords, divinationStrength: d.strength, divinationEligible: true, meaningVersion: 1,
    };
    const existing = await prisma.card.findUnique({ where: { slug: c.slug }, select: { id: true } });
    const card = await prisma.card.upsert({ where: { slug: c.slug }, update: data, create: { slug: c.slug, ...data } });
    if (existing) updated++; else created++;
    await prisma.cardSetMember.upsert({
      where: { setId_cardId: { setId: set.id, cardId: card.id } },
      update: {}, create: { setId: set.id, cardId: card.id },
    });
    await prisma.packCard.upsert({
      where: { packId_cardId: { packId: pack.id, cardId: card.id } },
      update: {}, create: { packId: pack.id, cardId: card.id },
    });
  }

  console.log(`Chat Relics ready · created ${created}, updated ${updated} cards · pack "${STREAMER_PACK.name}" in the store`);
  await disconnect();
}
main().catch((e) => { console.error(String(e).slice(0, 300)); process.exit(1); });
