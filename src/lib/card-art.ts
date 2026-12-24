/**
 * Where the painted card art appears outside /cards.
 *
 * Only slugs live here, because PageHero also renders inside client components
 * and must not pull the card copy into the browser bundle. Every slug is
 * checked against the card sets and public/cards/art/ by the tests.
 */
import { SECTION_HEADERS, type SectionHeader } from "@/lib/section-headers";

export const cardArtUrl = (slug: string) => `/cards/art/${slug}.webp`;

/** Three paintings fanned over the header art of each section. */
export const SECTION_CARDS: Record<SectionHeader, readonly [string, string, string]> = {
  codex: ["stream-barry", "panel-dr-orion", "stream-cookies"],
  transmissions: ["stream-tenminutes", "stream-ghosttrain", "stream-signalstrong"],
  lore: ["stream-kumquat", "stream-panelverse", "panel-michelle"],
  voices: ["stream-beans", "stream-psyche", "stream-loudhound"],
  search: ["stream-link", "stream-barry", "panel-kell"],
  oracle: ["stream-reading", "stream-nyx", "stream-wisest"],
  salon: ["stream-beeta", "stream-trench", "stream-whiskey"],
  initiation: ["stream-noknee", "stream-catchurch", "stream-unicycle"],
  trials: ["stream-potato", "stream-gong", "stream-muted"],
  constellation: ["stream-receipts", "stream-panelverse", "panel-selene"],
  broadcast: ["stream-nightbot", "stream-freakshow", "stream-screenshare"],
  threshold: ["stream-hi", "stream-unicycle", "stream-ehug"],
  colophon: ["stream-court", "stream-disclaimer", "stream-crashout"],
  sanctum: ["stream-plushies", "stream-chapel", "stream-lenore"],
};

const CARDS_BY_HEADER = new Map<string, readonly string[]>(
  (Object.keys(SECTION_HEADERS) as SectionHeader[]).map((k) => [SECTION_HEADERS[k], SECTION_CARDS[k]]),
);

/** The section's paintings for a header image, or none for one-off headers. */
export const cardsForHeader = (headerUrl: string): readonly string[] => CARDS_BY_HEADER.get(headerUrl) ?? [];
