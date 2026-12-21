/* Illustrations from the "Cult Codex redesign" canvas, drawn as inline SVG
   so they stay sharp at any size and cost no image requests. Colours are the
   canvas palette (see src/styles/redesign.css). */

import type { CSSProperties } from "react";

const fill: CSSProperties = { display: "block", width: "100%", height: "auto" };

/** Home hero: tarot card "0 · Psyche", a butterfly with eyes on its wings. */
export function PsycheCardArt() {
  return (
    <svg role="img" aria-label="A tarot card: a butterfly with open eyes on its wings, titled Psyche" viewBox="0 0 520 780" style={fill}>
      
<rect x="4" y="4" width="512" height="772" rx="26" fill="#ffffff" stroke="#14143a" strokeWidth="6" />
<rect x="28" y="84" width="464" height="600" fill="#c9dcf5" stroke="#14143a" strokeWidth="5" />
<path d="M260 330L28 84h70zM260 330L170 84h60zM260 330L290 84h60zM260 330L422 84h70zM260 330L492 170v74zM260 330L28 170v74z" fill="#ffffff" />
<path d="M28 560C120 520 180 590 260 556s150-30 232 6v122H28z" fill="#2545c4" stroke="#14143a" strokeWidth="5" />
<path d="M50 612q22-16 44 0t44 0 44 0 44 0M294 612q22-16 44 0t44 0 44 0 44 0M94 648q22-16 44 0t44 0 44 0 44 0 44 0 44 0 44 0" fill="none" stroke="#c9dcf5" strokeWidth="5" strokeLinecap="round" />
<rect x="28" y="84" width="464" height="600" fill="none" stroke="#14143a" strokeWidth="5" />
<g className="cx-wing" stroke="#14143a" strokeWidth="6" strokeLinejoin="round">
<g transform="translate(0 0)">
<path d="M264 320C290 180 390 108 478 128c10 110-60 212-214 212z" fill="#d62f1f" />
<path d="M264 350c96-14 176 30 170 104-6 66-108 74-146 10-16-28-24-70-24-114z" fill="#f6c61c" />
<path d="M452 146l-26 26M466 178l-34 16M464 214l-36 4M450 250l-34-8M424 282l-28-18M392 306l-20-26M414 134l-14 32M376 146l-2 32" fill="none" strokeLinecap="round" />
<path d="M412 420l-26 6M416 456l-28-8M396 486l-20-20M362 498l-8-28" fill="none" strokeLinecap="round" />
<g className="cx-lid"><path d="M296 246q50-62 108-34-28 62-108 34z" fill="#ffffff" strokeWidth="5" /><circle cx="352" cy="227" r="21" fill="#2545c4" strokeWidth="5" /><circle cx="352" cy="227" r="8" fill="#14143a" stroke="none" /></g>
<circle cx="332" cy="422" r="34" fill="#2545c4" strokeWidth="5" /><circle cx="332" cy="422" r="15" fill="#ffffff" strokeWidth="5" />
</g><g transform="translate(520 0) scale(-1 1)">
<path d="M264 320C290 180 390 108 478 128c10 110-60 212-214 212z" fill="#d62f1f" />
<path d="M264 350c96-14 176 30 170 104-6 66-108 74-146 10-16-28-24-70-24-114z" fill="#f6c61c" />
<path d="M452 146l-26 26M466 178l-34 16M464 214l-36 4M450 250l-34-8M424 282l-28-18M392 306l-20-26M414 134l-14 32M376 146l-2 32" fill="none" strokeLinecap="round" />
<path d="M412 420l-26 6M416 456l-28-8M396 486l-20-20M362 498l-8-28" fill="none" strokeLinecap="round" />
<g className="cx-lid"><path d="M296 246q50-62 108-34-28 62-108 34z" fill="#ffffff" strokeWidth="5" /><circle cx="352" cy="227" r="21" fill="#2545c4" strokeWidth="5" /><circle cx="352" cy="227" r="8" fill="#14143a" stroke="none" /></g>
<circle cx="332" cy="422" r="34" fill="#2545c4" strokeWidth="5" /><circle cx="332" cy="422" r="15" fill="#ffffff" strokeWidth="5" />
</g>
</g>
<path d="M254 262C240 200 206 172 176 186M266 262c14-62 48-90 78-76" fill="none" stroke="#14143a" strokeWidth="6" strokeLinecap="round" />
<path d="M260 256c20 0 24 26 18 44 10 40 6 150-18 206-24-56-28-166-18-206-6-18-2-44 18-44z" fill="#14143a" />
<path d="M248 330h24M247 360h26M248 390h24M250 420h20M253 450h14" stroke="#f6c61c" strokeWidth="5" strokeLinecap="round" />
<text x="260" y="62" textAnchor="middle" fontFamily="Grenze Gotisch, Georgia, serif" fontWeight="600" fontSize="42" fill="#14143a">0</text>
<text x="260" y="748" textAnchor="middle" fontFamily="Grenze Gotisch, Georgia, serif" fontWeight="600" fontSize="54" fill="#14143a">Psyche</text>

    </svg>
  );
}

/** Home "Find a moment" card. */
export function FindMomentArt() {
  return (
    <svg aria-hidden viewBox="0 0 380 440" style={fill}>
      <rect x="3" y="3" width="374" height="434" rx="20" fill="#fff" stroke="#14143a" strokeWidth="5" /><rect x="22" y="22" width="336" height="330" fill="#14143a" /><path d="M190 180L60 352h260z" fill="#f6c61c" /><g stroke="#f4f5f7" strokeWidth="4" strokeLinecap="round"><path d="M70 70v14M63 77h14M310 62v14M303 69h14M96 176v14M89 183h14M300 190v14M293 197h14" /></g><path d="M160 86q30-44 60 0" fill="none" stroke="#f4f5f7" strokeWidth="6" /><path d="M144 92h92l-10 24h-72zM154 200h72l12 22h-96z" fill="#d62f1f" /><path d="M156 116h68v84h-68z" fill="#fff" /><path d="M190 128c22 26 22 60 0 62-22-2-22-36 0-62z" fill="#d62f1f" /><path d="M190 154c9 12 9 32 0 34-9-2-9-22 0-34z" fill="#f6c61c" /><path d="M22 300h336v52H22z" fill="#2545c4" /><path d="M60 326h260" stroke="#c9dcf5" strokeWidth="4" strokeDasharray="3 13" strokeLinecap="round" /><text x="190" y="410" textAnchor="middle" fontFamily="Grenze Gotisch, Georgia, serif" fontWeight="600" fontSize="44" fill="#14143a">Find a moment</text>
    </svg>
  );
}

/** Home "Trace a pattern" card. */
export function TracePatternArt() {
  return (
    <svg aria-hidden viewBox="0 0 380 440" style={fill}>
      <rect x="3" y="3" width="374" height="434" rx="20" fill="#fff" stroke="#14143a" strokeWidth="5" /><rect x="22" y="22" width="336" height="330" fill="#d62f1f" /><g fill="none" stroke="#fff" strokeWidth="5"><path d="M190 187L190 70M190 187L292 128M190 187L292 246M190 187L190 304M190 187L88 246M190 187L88 128" /><path d="M190 70L292 246H88zM190 304L292 128H88z" /></g><g stroke="#14143a" strokeWidth="5"><circle cx="190" cy="187" r="40" fill="#f6c61c" /><circle cx="190" cy="70" r="22" fill="#c9dcf5" /><circle cx="292" cy="128" r="22" fill="#fff" /><circle cx="292" cy="246" r="22" fill="#c9dcf5" /><circle cx="190" cy="304" r="22" fill="#fff" /><circle cx="88" cy="246" r="22" fill="#c9dcf5" /><circle cx="88" cy="128" r="22" fill="#fff" /></g><path d="M160 187q30-30 60 0-30 30-60 0z" fill="#fff" stroke="#14143a" strokeWidth="4" /><circle cx="190" cy="187" r="9" fill="#14143a" /><text x="190" y="410" textAnchor="middle" fontFamily="Grenze Gotisch, Georgia, serif" fontWeight="600" fontSize="44" fill="#14143a">Trace a pattern</text>
    </svg>
  );
}

/** Home "Ask the Oracle" card. */
export function AskOracleArt() {
  return (
    <svg aria-hidden viewBox="0 0 380 440" style={fill}>
      <rect x="3" y="3" width="374" height="434" rx="20" fill="#fff" stroke="#14143a" strokeWidth="5" /><rect x="22" y="22" width="336" height="330" fill="#f6c61c" /><path d="M40 60h52v292H40z" fill="#14143a" /><path d="M288 60h52v292h-52z" fill="#fff" stroke="#14143a" strokeWidth="5" /><path d="M32 46h68v22H32zM280 46h68v22h-68z" fill="#d62f1f" /><path d="M190 120c50 0 62 60 66 120l24 112H100l24-112c4-60 16-120 66-120z" fill="#2545c4" stroke="#14143a" strokeWidth="5" /><path d="M190 138c26 0 34 26 30 50-4 22-16 34-30 34s-26-12-30-34c-4-24 4-50 30-50z" fill="#fff" stroke="#14143a" strokeWidth="5" /><path d="M172 176q8-7 15 0M193 176q8-7 15 0M182 203q8 5 16 0" fill="none" stroke="#14143a" strokeWidth="4" strokeLinecap="round" /><path d="M150 100a42 42 0 0 0 80 0 40 46 0 1 1-80 0z" fill="#fff" stroke="#14143a" strokeWidth="5" /><path d="M140 262h100v54H140z" fill="#fff" stroke="#14143a" strokeWidth="5" /><path d="M156 280h68M156 296h48" stroke="#d62f1f" strokeWidth="5" strokeLinecap="round" /><text x="190" y="410" textAnchor="middle" fontFamily="Grenze Gotisch, Georgia, serif" fontWeight="600" fontSize="44" fill="#14143a">Ask the Oracle</text>
    </svg>
  );
}

/** Oracle hero: Nyx as The High Priestess. */
export function NyxCardArt() {
  return (
    <svg role="img" aria-label="Tarot card of Nyx, the High Priestess, seated between a dark and a light pillar with a scroll" viewBox="0 0 420 640" style={fill}>
      
<rect x="4" y="4" width="412" height="632" rx="24" fill="#ffffff" />
<rect x="24" y="72" width="372" height="486" fill="#2545c4" stroke="#14143a" strokeWidth="5" />
<g fill="#ffffff"><circle cx="128" cy="112" r="4" /><circle cx="292" cy="106" r="4" /><circle cx="118" cy="190" r="4" /><circle cx="306" cy="200" r="4" /><circle cx="140" cy="256" r="4" /><circle cx="286" cy="262" r="4" /></g>
<path d="M44 130h52v428H44z" fill="#14143a" stroke="#14143a" strokeWidth="5" /><path d="M324 130h52v428h-52z" fill="#ffffff" stroke="#14143a" strokeWidth="5" />
<path d="M34 104h72v30H34zM314 104h72v30h-72z" fill="#f6c61c" stroke="#14143a" strokeWidth="5" />
<path d="M210 176c64 0 78 74 86 156l34 226H90l34-226c8-82 22-156 86-156z" fill="#d62f1f" stroke="#14143a" strokeWidth="6" />
<path d="M210 176c34 0 44 40 44 76 0 60 30 130 40 306H126c10-176 40-246 40-306 0-36 10-76 44-76z" fill="#ffffff" stroke="#14143a" strokeWidth="5" />
<path d="M210 196c28 0 38 24 35 54-3 28-17 44-35 44s-32-16-35-44c-3-30 7-54 35-54z" fill="#c9dcf5" stroke="#14143a" strokeWidth="5" />
<path d="M185 240q10-9 19 0-9 8-19 0zM216 240q10-9 19 0-9 8-19 0z" fill="#14143a" /><path d="M210 246v16M200 276q10 6 20 0" fill="none" stroke="#14143a" strokeWidth="4" strokeLinecap="round" />
<path d="M146 120a64 66 0 0 0 128 0 72 46 0 0 1-128 0z" fill="#f6c61c" stroke="#14143a" strokeWidth="5" strokeLinejoin="round" /><circle cx="210" cy="122" r="18" fill="#ffffff" stroke="#14143a" strokeWidth="5" />
<path d="M134 392h152v82H134z" fill="#f6c61c" stroke="#14143a" strokeWidth="5" /><path d="M134 392a12 41 0 0 0 0 82M286 392a12 41 0 0 1 0 82" fill="#f6c61c" stroke="#14143a" strokeWidth="5" />
<path d="M154 414h112M154 433h112M154 452h70" stroke="#14143a" strokeWidth="5" strokeLinecap="round" />
<text x="210" y="54" textAnchor="middle" fontFamily="Grenze Gotisch, Georgia, serif" fontWeight="600" fontSize="38" fill="#14143a">II</text>
<text x="210" y="611" textAnchor="middle" fontFamily="Grenze Gotisch, Georgia, serif" fontWeight="600" fontSize="40" fill="#14143a">The High Priestess</text>

    </svg>
  );
}

/** People page: the small relationship-map glyph. */
export function PeopleMapArt() {
  return (
    <svg aria-hidden viewBox="0 0 380 170" style={{ flex: "1 1 260px", maxWidth: 380, minWidth: 0, height: "auto" }}>
      <g stroke="#14143a" strokeWidth="4">
        <path d="M190 85L60 40M190 85L80 136M190 85L316 34M190 85L330 130M60 40L80 136M316 34L330 130M190 85L244 24M244 24L316 34" fill="none" />
        <circle cx="190" cy="85" r="32" fill="#d62f1f" />
        <circle cx="60" cy="40" r="18" fill="#f6c61c" />
        <circle cx="80" cy="136" r="18" fill="#fff" />
        <circle cx="316" cy="34" r="18" fill="#fff" />
        <circle cx="330" cy="130" r="18" fill="#f6c61c" />
        <circle cx="244" cy="24" r="12" fill="#2545c4" />
      </g>
    </svg>
  );
}

/** Themes page: one emblem on a coloured ground. */
export function ThemeArt({ bg, ink, d, e, f }: { bg: string; ink: string; d: string; e: string; f?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 260 200" style={{ ...fill, background: bg }}>
      <g transform="translate(130 100)" fill={ink} stroke="#14143a" strokeWidth="5" strokeLinejoin="round" strokeLinecap="round">
        <path d={d} />
        {f ? <path d={f} /> : null}
        <path d={e} fill="none" />
      </g>
    </svg>
  );
}

export function PlayIcon() {
  return (
    <svg aria-hidden width="18" height="20" viewBox="0 0 18 20">
      <path d="M1 1l16 9-16 9z" fill="#14143a" />
    </svg>
  );
}
