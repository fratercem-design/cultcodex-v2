/**
 * Rule-based stock-word pass over Psychenomicon chapters: swaps flagged words
 * ("leverages", "underscores", "profound", ...) for plain ones, no model.
 *
 * Each rule only fires in a form where its swap reads right: verbs by tense,
 * a bare "leverage" or "foster" only after "to", a modal or "and"/"or" (so the
 * noun "leverage" and "foster care" stay), "testament" only in "a testament
 * to". A preceding "a"/"an" is corrected to match the new word. Words inside
 * quotes are left alone. Words with no safe one-word swap ("transformative",
 * "harness") are not touched.
 *
 * Scope: every chapter with a findSlop() hit. A chapter is saved only if it
 * passes checkRewrite(). Read-only by default: prints totals, per-rule counts
 * and SAMPLE chapters' swaps. The -apply wrapper saves.
 */
import { getPrisma, disconnect } from "../ingest/lib";
import { checkRewrite, findSlop, type ChapterProse } from "../../src/lib/psychenomicon-slop";

const SAMPLE = 10;

// Verb position for a base form: after "to", a modal, or "and"/"or".
const VERB_BEFORE = String.raw`(?<=\b(?:to|can|could|will|would|may|might|must|should|and|or)\s)`;
// After an auxiliary a past form is a participle ("was shown", "had begun").
const AUX_BEFORE = String.raw`(?<=\b(?:is|was|are|were|be|been|being|has|have|had|having)\s)`;

interface Rule {
  re: RegExp;
  to: string | ((m: string, ...groups: string[]) => string);
}

const w = (word: string) => new RegExp(String.raw`\b${word}\b`, "gi");

// Order matters: phrases before the single words they contain.
const RULES: Rule[] = [
  { re: /\ba testament to\b/gi, to: "proof of" },
  { re: /\btestament to\b/gi, to: "proof of" },
  { re: /\ba myriad of\b/gi, to: "many" },
  { re: /\ba delicate balance\b/gi, to: "a balance" },
  { re: /\bat its core\b/gi, to: "at heart" },
  { re: /\bnavigates the\b/gi, to: "moves through the" },
  { re: /\bnavigated the\b/gi, to: "moved through the" },
  { re: /\bnavigating the\b/gi, to: "moving through the" },
  { re: /\bnavigate the\b/gi, to: "move through the" },
  { re: /\bembarks (on|upon)\b/gi, to: "begins" },
  { re: new RegExp(AUX_BEFORE + String.raw`embarked (?:on|upon)\b`, "gi"), to: "begun" },
  { re: /\bembarked (on|upon)\b/gi, to: "began" },
  { re: /\bembarking (on|upon)\b/gi, to: "beginning" },
  { re: /\bembark (on|upon)\b/gi, to: "begin" },
  { re: /\bresonates with\b/gi, to: "connects with" },
  { re: /\bresonated with\b/gi, to: "connected with" },
  { re: /\bresonating with\b/gi, to: "connecting with" },
  { re: /\bresonate with\b/gi, to: "connect with" },
  // Verbs.
  { re: w("leverages"), to: "uses" },
  { re: w("leveraged"), to: "used" },
  { re: w("leveraging"), to: "using" },
  { re: new RegExp(VERB_BEFORE + String.raw`leverage\b`, "gi"), to: "use" },
  { re: /\bunderscored by\b/gi, to: "highlighted by" },
  { re: w("underscores"), to: "highlights" },
  { re: w("underscored"), to: "highlighted" },
  { re: w("underscoring"), to: "highlighting" },
  { re: new RegExp(VERB_BEFORE + String.raw`underscore\b`, "gi"), to: "highlight" },
  { re: /\bshowcased by\b/gi, to: "shown by" },
  { re: w("showcases"), to: "shows" },
  { re: new RegExp(AUX_BEFORE + String.raw`showcased\b`, "gi"), to: "shown" },
  { re: w("showcased"), to: "showed" },
  { re: w("showcasing"), to: "showing" },
  { re: new RegExp(VERB_BEFORE + String.raw`showcase\b`, "gi"), to: "show" },
  { re: w("delves"), to: "digs" },
  { re: w("delved"), to: "dug" },
  { re: w("delving"), to: "digging" },
  { re: new RegExp(VERB_BEFORE + String.raw`delve\b`, "gi"), to: "dig" },
  { re: w("fosters"), to: "builds" },
  { re: w("fostered"), to: "built" },
  { re: w("fostering"), to: "building" },
  { re: new RegExp(VERB_BEFORE + String.raw`foster\b(?!\s+(?:care|home|homes|parents?|child|children|kids?|family|families))`, "gi"), to: "build" },
  // Adjectives and adverbs.
  { re: w("profoundly"), to: "deeply" },
  { re: w("profound"), to: "deep" },
  { re: w("intricate"), to: "detailed" },
  { re: w("pivotal"), to: "key" },
  { re: w("crucial"), to: "important" },
  { re: w("palpable"), to: "clear" },
  { re: w("vibrant"), to: "lively" },
  { re: w("multifaceted"), to: "many-sided" },
  { re: w("unwavering"), to: "steady" },
  { re: w("indelible"), to: "lasting" },
  { re: w("poignantly"), to: "movingly" },
  { re: w("poignant"), to: "moving" },
  { re: w("seamlessly"), to: "smoothly" },
  { re: w("seamless"), to: "smooth" },
  { re: w("robust"), to: "strong" },
  { re: w("nuanced"), to: "subtle" },
  { re: w("undeniably"), to: "clearly" },
  { re: w("undeniable"), to: "clear" },
  { re: w("inexorably"), to: "relentlessly" },
  { re: w("inexorable"), to: "relentless" },
  { re: w("ineffable"), to: "indescribable" },
  { re: w("unparalleled"), to: "unmatched" },
  { re: w("quintessential"), to: "classic" },
  { re: w("visceral"), to: "raw" },
  { re: w("myriad"), to: "many" },
  // Nouns.
  { re: w("interplay"), to: "interaction" },
  { re: w("juxtaposition"), to: "contrast" },
  { re: w("tapestry"), to: "web" },
];

export interface Swap {
  from: string;
  to: string;
}

/** Character ranges inside quotes ('…' as speech, "…", “…”), left untouched. */
export function quotedRanges(text: string): Array<[number, number]> {
  const out: Array<[number, number]> = [];
  for (const m of text.matchAll(/["“][^"”]*["”]/g)) out.push([m.index, m.index + m[0].length]);
  // Curly single quotes: ’ inside a word (Psyche’s, don’t) is an apostrophe.
  for (const m of text.matchAll(/‘(?:[^’\n]|’(?=\w))*’/g)) out.push([m.index, m.index + m[0].length]);
  // A straight single quote opens after a space, bracket or line start and closes
  // before a space, punctuation or the end, so apostrophes (don't) are skipped.
  for (const m of text.matchAll(/(?<=^|[\s(—])'(?:[^'\n]|'(?=\w))*?'(?=[\s.,;:!?)—]|$)/g)) out.push([m.index, m.index + m[0].length]);
  return out;
}

const keepCase = (from: string, to: string) =>
  from[0] === from[0].toUpperCase() && from[0] !== from[0].toLowerCase() ? to[0].toUpperCase() + to.slice(1) : to;

/** Applies every rule to a block of text, outside quotes. */
export function swapText(text: string): { text: string; swaps: Swap[] } {
  const swaps: Swap[] = [];
  let out = text;
  for (const rule of RULES) {
    const quoted = quotedRanges(out);
    out = out.replace(rule.re, (m: string, ...args: unknown[]) => {
      const offset = args.find((a) => typeof a === "number") as number;
      if (quoted.some(([s, e]) => offset >= s && offset < e)) return m;
      const to = keepCase(m, typeof rule.to === "string" ? rule.to : rule.to(m));
      swaps.push({ from: m, to });
      return to;
    });
  }
  // Fix "a"/"an" in front of any word that changed.
  for (const s of new Set(swaps.map((x) => x.to))) {
    const vowel = /^[aeiou]/i.test(s);
    const esc = s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    out = out.replace(new RegExp(String.raw`\b(a|an|A|An)(\s+)(${esc})\b`, "g"), (_m, art: string, sp: string, word: string) => {
      const right = vowel ? (art[0] === "A" ? "An" : "an") : art[0] === "A" ? "A" : "a";
      return `${right}${sp}${word}`;
    });
  }
  return { text: out, swaps };
}

/** Swaps every field; null when nothing changed. */
export function swapChapter(c: ChapterProse): { after: ChapterProse; swaps: Swap[] } | null {
  const swaps: Swap[] = [];
  const field = (s: string) => {
    const r = swapText(s);
    swaps.push(...r.swaps);
    return r.text;
  };
  const after: ChapterProse = {
    canonText: field(c.canonText),
    interpretationText: field(c.interpretationText),
    mythicText: field(c.mythicText),
    emergingSignals: c.emergingSignals.map(field),
  };
  return swaps.length ? { after, swaps } : null;
}

const allText = (c: ChapterProse) =>
  [c.canonText, c.interpretationText, c.mythicText, ...c.emergingSignals].join("\n\n");

export async function run(apply: boolean) {
  const prisma = getPrisma();
  const rows = await prisma.psychenomiconChapter.findMany({
    select: {
      id: true, chapterNumber: true, title: true, updatedAt: true,
      canonText: true, interpretationText: true, mythicText: true, emergingSignals: true,
    },
  });
  const todo = rows
    .map((r) => ({ ...r, hits: findSlop(allText(r)).length }))
    .filter((r) => r.hits > 0)
    .sort((a, b) => b.hits - a.hits);

  console.log(`${apply ? "APPLY" : "DRY RUN (read-only)"}: ${todo.length} chapters with a hit\n`);
  const tally = { changed: 0, saved: 0, unchanged: 0, rejected: 0, stale: 0, swaps: 0, hitsBefore: 0, hitsAfter: 0 };
  const byRule = new Map<string, number>();
  let shown = 0;
  for (const c of todo) {
    const label = `CH.${String(c.chapterNumber).padStart(4, "0")} ${c.title}`;
    const res = swapChapter(c);
    if (!res) {
      tally.unchanged++;
      continue;
    }
    const problems = checkRewrite(c, res.after);
    if (problems.length) {
      tally.rejected++;
      console.log(`  ✗ ${label}: rejected (${problems.join("; ")})`);
      continue;
    }
    const hitsAfter = findSlop(allText(res.after)).length;
    tally.changed++;
    tally.swaps += res.swaps.length;
    tally.hitsBefore += c.hits;
    tally.hitsAfter += hitsAfter;
    for (const s of res.swaps) {
      const k = `${s.from.toLowerCase()} → ${s.to.toLowerCase()}`;
      byRule.set(k, (byRule.get(k) ?? 0) + 1);
    }
    if (!apply) {
      if (shown++ < SAMPLE) {
        console.log(`\n══ ${label} · hits ${c.hits} → ${hitsAfter} ══`);
        const before = allText(c);
        for (const s of res.swaps) {
          const i = before.toLowerCase().indexOf(s.from.toLowerCase());
          const ctx = i < 0 ? s.from : before.slice(Math.max(0, i - 60), i + s.from.length + 60).replace(/\s+/g, " ");
          console.log(`  ${s.from} → ${s.to}   …${ctx}…`);
        }
      }
      continue;
    }
    // Only overwrite the row we read: anything edited since is skipped.
    const { count } = await prisma.psychenomiconChapter.updateMany({
      where: { id: c.id, updatedAt: c.updatedAt },
      data: res.after,
    });
    if (count === 0) {
      tally.stale++;
      continue;
    }
    tally.saved++;
  }
  if (!apply) {
    // What stays flagged as a stock word, with a few contexts each, to see why.
    const left = new Map<string, string[]>();
    for (const c of todo) {
      const res = swapChapter(c);
      const text = allText(res ? res.after : c);
      for (const h of findSlop(text)) {
        if (h.kind !== "word") continue;
        const list = left.get(h.match) ?? [];
        if (list.length < 4) {
          const i = text.toLowerCase().indexOf(h.match);
          list.push(text.slice(Math.max(0, i - 50), i + h.match.length + 50).replace(/\s+/g, " "));
        }
        left.set(h.match, list);
      }
    }
    console.log(`\nStill flagged (sample contexts):`);
    for (const [k, ctx] of left) console.log(`  ${k}:\n${ctx.map((x) => `    …${x}…`).join("\n")}`);
  }
  console.log(`\nSwaps by word:`);
  for (const [k, n] of [...byRule].sort((a, b) => b[1] - a[1])) console.log(`  ${String(n).padStart(5)}  ${k}`);
  console.log(
    `\nSummary: ${apply ? `saved ${tally.saved}` : `would change ${tally.changed}`} chapters, ` +
      `${tally.swaps} swaps (hits ${tally.hitsBefore} → ${tally.hitsAfter}) · ` +
      `nothing to swap ${tally.unchanged} · rejected ${tally.rejected}` +
      `${apply ? ` · changed since read ${tally.stale}` : ""}`,
  );
  await disconnect();
}

if (process.argv[1]?.endsWith("psychenomicon-word-swap.ts")) {
  run(process.argv.includes("--apply")).catch(async (e) => {
    console.error(e);
    await disconnect();
    process.exit(1);
  });
}
