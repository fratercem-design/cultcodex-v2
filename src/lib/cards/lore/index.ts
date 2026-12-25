import { STREAMER } from "../streamer";
import { ARCHIVE_LORE_1 } from "./archive-1";
import { ARCHIVE_LORE_2 } from "./archive-2";
import { PANEL_LORE } from "./panel";
import { SEASON_1_LORE } from "./season-1";
import { SPECIAL_EDITION_LORE } from "./special-editions";

const LORE = new Map<string, string>([
  ...STREAMER.map((c): [string, string] => [c.slug, c.lore]),
  ...Object.entries({
    ...PANEL_LORE, ...SEASON_1_LORE, ...SPECIAL_EDITION_LORE, ...ARCHIVE_LORE_1, ...ARCHIVE_LORE_2,
  }),
]);

/**
 * The lore paragraph shown when a card is opened. Import this on the server
 * only, so the text is not bundled for every visitor. Tarot cards have none
 * here: their flavour text already is their paragraph.
 */
export const cardLore = (slug: string): string | undefined => LORE.get(slug);
