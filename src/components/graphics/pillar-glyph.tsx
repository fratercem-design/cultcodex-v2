// One drawing per pillar: two filled shapes and a line drawing on a flat color.
// Coordinates are centered on 0,0 in a 260 x 200 frame.
const INK = { red: "#d62f1f", yellow: "#f6c61c", blue: "#2545c4", pale: "#c9dcf5", white: "#ffffff" } as const;

interface Glyph {
  ground: keyof typeof INK;
  fill: keyof typeof INK;
  shape: string;
  lines: string;
  overlay?: string;
}

const GLYPHS: Record<string, Glyph> = {
  tarot: {
    ground: "red",
    fill: "white",
    shape: "M-78-46l58-16 30 108-58 16zM20-62l58 16-30 108-58-16z",
    lines: "M0-34l12 25-12 25-12-25z",
    overlay: "M-32-68h64v118h-64z",
  },
  consciousness: {
    ground: "yellow",
    fill: "white",
    shape: "M-92 0Q0-88 92 0 0 88-92 0z",
    lines: "M34 0a34 34 0 1 1-68 0 34 34 0 1 1 68 0M12 0a12 12 0 1 1-24 0 12 12 0 1 1 24 0",
  },
  occult: {
    ground: "blue",
    fill: "yellow",
    shape: "M-24-22a34 34 0 1 1 48 0L36 64h-72z",
    lines: "M-64-60l-20-12M64-60l20-12M-72-20h-22M72-20h22",
  },
  ai: {
    ground: "pale",
    fill: "red",
    shape: "M-54-50H54V44H-54zM-20 44h40v24h-40zM0-50v-24",
    lines: "M-34-12h22M12-12h22M-26 18h52M-54 0h-22M54 0h22",
  },
  astrology: {
    ground: "blue",
    fill: "white",
    shape: "M70 0A70 70 0 1 1-70 0 70 70 0 1 1 70 0z",
    lines: "M36 0a36 36 0 1 1-72 0 36 36 0 1 1 72 0M0-70v34M0 36v34M-70 0h34M36 0h34M50-50L26-26M-50 50l24-24M-50-50l24 24M50 50L26 26",
  },
  spirituality: {
    ground: "red",
    fill: "yellow",
    shape: "M0 62C-78 10-70-52-32-52-12-52 0-36 0-24 0-36 12-52 32-52 70-52 78 10 0 62z",
    lines: "M0-24l-14 26 26 10-14 26",
  },
  "human-behavior": {
    ground: "yellow",
    fill: "pale",
    shape: "M-84-50q42 18 80 0v44q0 50-40 66-40-16-40-66zM4-50q38 18 80 0v44q0 50-40 66-40-16-40-66z",
    lines: "M-66-12h14M-34-12h14M-62 22q18 18 36 0M22-12h14M54-12h14M26 34q18-18 36 0",
  },
  "open-panels": {
    ground: "pale",
    fill: "white",
    shape: "M-88-60H20v66h-66l-22 24V6h-20z",
    lines: "M-66-38h64M-66-18h44M16 8h50M16 28h34",
    overlay: "M-6-14H88v62H68v22L46 48H-6z",
  },
  music: {
    ground: "blue",
    fill: "red",
    shape: "M-26-40a26 26 0 0 1 52 0V6a26 26 0 0 1-52 0z",
    lines: "M-46-6v12a46 46 0 0 0 92 0V-6M0 52v22M-28 74h56M-26-36h52M-26-16h52",
  },
  relationships: {
    ground: "red",
    fill: "white",
    shape: "M-38 62c-44-24-40-68 0-126 40 58 44 102 0 126zM38 62c-44-24-40-68 0-126 40 58 44 102 0 126z",
    lines: "M-38 46c-16-14-12-32 0-48 12 16 16 34 0 48M38 46c-16-14-12-32 0-48 12 16 16 34 0 48",
  },
  mythology: {
    ground: "yellow",
    fill: "red",
    shape: "M-78-34L0-74l78 40zM-78 50H78v20H-78zM-62-30h22v80h-22zM-11-30h22v80h-22zM40-30h22v80H40z",
    lines: "M0-54v4",
  },
};

/** The illustration for a pillar. Unknown slugs get the tarot cards. */
export function PillarGlyph({ slug, className }: { slug: string; className?: string }) {
  const glyph = GLYPHS[slug] ?? GLYPHS.tarot;
  return (
    <svg aria-hidden="true" viewBox="0 0 260 200" className={className} style={{ background: INK[glyph.ground] }}>
      <g
        transform="translate(130 100)"
        fill={INK[glyph.fill]}
        stroke="#14143a"
        strokeWidth="5"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        <path d={glyph.shape} />
        {glyph.overlay && <path d={glyph.overlay} />}
        <path d={glyph.lines} fill="none" />
      </g>
    </svg>
  );
}
