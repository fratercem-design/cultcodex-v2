/**
 * The eleven themes on the redesign's Themes page. Editorial config, not
 * database rows: five open the hand-made themed collection (a guide plus its
 * episodes), the rest open a search across the archive.
 */
export interface Theme {
  name: string;
  say: string;
  href: string;
  /** Emblem art: background, fill, and three path strings (see ThemeArt). */
  art: { bg: string; ink: string; d: string; e: string; f?: string };
}

const R = "#d62f1f", Y = "#f6c61c", B = "#2545c4", P = "#c9dcf5", W = "#ffffff";
const search = (q: string) => `/search?q=${encodeURIComponent(q)}`;

export const THEMES: Theme[] = [
  { name: "Tarot", say: "Live readings, the Major Arcana, and divination as a thinking tool.", href: search("tarot"),
    art: { bg: R, ink: W, d: "M-78-46l58-16 30 108-58 16zM20-62l58 16-30 108-58-16z", e: "M0-34l12 25-12 25-12-25z", f: "M-32-68h64v118h-64z" } },
  { name: "Consciousness", say: "The self, awareness, non-duality, and the hard problem, live.", href: "/collections/consciousness-and-reality",
    art: { bg: Y, ink: W, d: "M-92 0Q0-88 92 0 0 88-92 0z", e: "M34 0a34 34 0 1 1-68 0 34 34 0 1 1 68 0M12 0a12 12 0 1 1-24 0 12 12 0 1 1 24 0" } },
  { name: "Occult & Hidden Knowledge", say: "Hermeticism, alchemy, chaos magick, and the Mahavidyas.", href: "/collections/occult-and-hidden-knowledge",
    art: { bg: B, ink: Y, d: "M-24-22a34 34 0 1 1 48 0L36 64h-72z", e: "M-64-60l-20-12M64-60l20-12M-72-20h-22M72-20h22" } },
  { name: "AI & The Future", say: "Machine intelligence, the future of mind, and tech as ritual.", href: "/collections/ai-and-the-future",
    art: { bg: P, ink: R, d: "M-54-50H54V44H-54zM-20 44h40v24h-40zM0-50v-24", e: "M-34-12h22M12-12h22M-26 18h52M-54 0h-22M54 0h22" } },
  { name: "Astrology", say: "Natal charts, transits, Lilith, and the Sabian symbols.", href: search("astrology"),
    art: { bg: B, ink: W, d: "M70 0A70 70 0 1 1-70 0 70 70 0 1 1 70 0z", e: "M36 0a36 36 0 1 1-72 0 36 36 0 1 1 72 0M0-70v34M0 36v34M-70 0h34M36 0h34M50-50L26-26M-50 50l24-24M-50-50l24 24M50 50L26 26" } },
  { name: "Spirituality & Healing", say: "Shadow work, awakening, and turning wounds into wisdom.", href: search("shadow work"),
    art: { bg: R, ink: Y, d: "M0 62C-78 10-70-52-32-52-12-52 0-36 0-24 0-36 12-52 32-52 70-52 78 10 0 62z", e: "M0-24l-14 26 26 10-14 26" } },
  { name: "Human Behavior", say: "Narcissism, manipulation, shadow, and why people do what they do.", href: "/collections/human-behavior",
    art: { bg: Y, ink: P, d: "M-84-50q42 18 80 0v44q0 50-40 66-40-16-40-66zM4-50q38 18 80 0v44q0 50-40 66-40-16-40-66z", e: "M-66-12h14M-34-12h14M-62 22q18 18 36 0M22-12h14M54-12h14M26 34q18-18 36 0" } },
  { name: "Open Panels & Internet Culture", say: "The panelverse, trolls, drama, and live unscripted chaos.", href: "/collections/wild-conversations",
    art: { bg: P, ink: W, d: "M-88-60H20v66h-66l-22 24V6h-20z", e: "M-66-38h64M-66-18h44M16 8h50M16 28h34", f: "M-6-14H88v62H68v22L46 48H-6z" } },
  { name: "Music & Performance", say: "Freestyle, diss tracks, AI anthems, and live rap battles.", href: search("music"),
    art: { bg: B, ink: R, d: "M-26-40a26 26 0 0 1 52 0V6a26 26 0 0 1-52 0z", e: "M-46-6v12a46 46 0 0 0 92 0V-6M0 52v22M-28 74h56M-26-36h52M-26-16h52" } },
  { name: "Relationships & Dating", say: "Twin flames, situationships, attachment, and the ick.", href: search("relationships"),
    art: { bg: R, ink: W, d: "M-38 62c-44-24-40-68 0-126 40 58 44 102 0 126zM38 62c-44-24-40-68 0-126 40 58 44 102 0 126z", e: "M-38 46c-16-14-12-32 0-48 12 16 16 34 0 48M38 46c-16-14-12-32 0-48 12 16 16 34 0 48" } },
  { name: "Mythology & Archetypes", say: "Jungian archetypes, gods, and the myths we live by.", href: search("archetypes"),
    art: { bg: Y, ink: R, d: "M-78-34L0-74l78 40zM-78 50H78v20H-78zM-62-30h22v80h-22zM-11-30h22v80h-22zM40-30h22v80H40z", e: "M0-54v4" } },
];
