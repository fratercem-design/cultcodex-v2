/**
 * Rule-based second pass over Psychenomicon chapters: rewrites em-dash pairs
 * ("A — aside — B") without a model, so no words change.
 *
 * In each sentence with exactly two em dashes, the aside goes in parentheses
 * when it holds a comma, quote, colon or semicolon (commas there would blur
 * where it ends), and between commas otherwise. Sentences with one dash or
 * three or more are left alone, as is a pair whose second dash ends the
 * sentence. Covers emergingSignals too, item by item.
 *
 * Scope: every chapter with at least MIN_HITS findSlop() hits (1: all of them,
 * since the 6+ run is done), including ones the first pass already edited
 * (this only touches dashes). Each chapter must keep
 * the same words and pass checkRewrite() before it is saved.
 *
 * Read-only by default: prints totals and SAMPLE chapters' changed sentences.
 * The -apply wrapper saves every chapter that changes.
 */
import { getPrisma, disconnect } from "../ingest/lib";
import { checkRewrite, findSlop, type ChapterProse } from "../../src/lib/psychenomicon-slop";

const MIN_HITS = 1;
const SAMPLE = 10;

// Sentence ends, allowing a closing quote or bracket before the space, so two
// sentences joined by ".' " are treated apart and a pair never spans them.
const SENTENCE_SPLIT = /((?<=[.!?]['"’”)]?)\s+)/;
const DASH = /\s*—\s*/g;

export interface Change {
  before: string;
  after: string;
}

/** Rewrites one sentence's em-dash pair, or returns null to leave it as is. */
export function fixSentence(sentence: string): string | null {
  const parts = sentence.split(DASH);
  if (parts.length !== 3) return null; // not exactly two dashes
  const [a, aside, b] = parts;
  if (!a.trim() || !aside.trim()) return null;
  // A second dash right before the sentence's end is a break, not an aside.
  if (!b.trim() || /^[.!?'"’”)]/.test(b)) return null;
  const head = a.replace(/[,;:]$/, "");
  const lead = /^[,;:]/.test(b) ? b : ` ${b}`;
  // An appositive ("a …") or a "which" clause after the aside still needs its comma.
  if (/[,;:'"‘’“”]/.test(aside)) return `${head} (${aside})${/^(a|an|which)\b/.test(b) ? "," : ""}${lead}`;
  return /^[,;:]/.test(b) ? `${head}, ${aside}${b}` : `${head}, ${aside},${lead}`;
}

/** Applies fixSentence across a block of text, keeping its spacing. */
export function fixText(text: string): { text: string; changes: Change[] } {
  const changes: Change[] = [];
  const out = text
    .split(SENTENCE_SPLIT)
    .map((piece, i) => {
      if (i % 2 === 1) return piece; // separator
      const fixed = fixSentence(piece);
      if (fixed === null) return piece;
      changes.push({ before: piece, after: fixed });
      return fixed;
    })
    .join("");
  return { text: out, changes };
}

const words = (s: string) => s.replace(/[^\p{L}\p{N}]+/gu, " ").trim();

/** Fixes every field; null when nothing changed. */
export function fixChapter(c: ChapterProse): { after: ChapterProse; changes: Change[] } | null {
  const changes: Change[] = [];
  const field = (s: string) => {
    const r = fixText(s);
    changes.push(...r.changes);
    return r.text;
  };
  const after: ChapterProse = {
    canonText: field(c.canonText),
    interpretationText: field(c.interpretationText),
    mythicText: field(c.mythicText),
    emergingSignals: c.emergingSignals.map(field),
  };
  return changes.length ? { after, changes } : null;
}

/** Problems that must stop a save: any word changed, or checkRewrite fails. */
export function checkDashFix(before: ChapterProse, after: ChapterProse): string[] {
  const problems = checkRewrite(before, after);
  const pairs: Array<[string, string, string]> = [
    ["canonText", before.canonText, after.canonText],
    ["interpretationText", before.interpretationText, after.interpretationText],
    ["mythicText", before.mythicText, after.mythicText],
    ...before.emergingSignals.map((s, i): [string, string, string] => [`emergingSignals[${i}]`, s, after.emergingSignals[i] ?? ""]),
  ];
  for (const [name, b, a] of pairs) if (words(b) !== words(a)) problems.push(`${name}: words changed`);
  return problems;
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
    .filter((r) => r.hits >= MIN_HITS)
    .sort((a, b) => b.hits - a.hits);

  console.log(`${apply ? "APPLY" : "DRY RUN (read-only)"}: ${todo.length} chapters with ${MIN_HITS}+ hits\n`);
  const tally = { changed: 0, saved: 0, unchanged: 0, rejected: 0, stale: 0, sentences: 0, hitsBefore: 0, hitsAfter: 0 };
  let shown = 0;
  for (const c of todo) {
    const label = `CH.${String(c.chapterNumber).padStart(4, "0")} ${c.title}`;
    const res = fixChapter(c);
    if (!res) {
      tally.unchanged++;
      continue;
    }
    const problems = checkDashFix(c, res.after);
    if (problems.length) {
      tally.rejected++;
      console.log(`  ✗ ${label}: rejected (${problems.join("; ")})`);
      continue;
    }
    const hitsAfter = findSlop(allText(res.after)).length;
    tally.changed++;
    tally.sentences += res.changes.length;
    tally.hitsBefore += c.hits;
    tally.hitsAfter += hitsAfter;
    if (!apply) {
      if (shown++ < SAMPLE) {
        console.log(`\n══ ${label} · hits ${c.hits} → ${hitsAfter} · ${res.changes.length} sentences ══`);
        for (const ch of res.changes) console.log(`\n- ${ch.before}\n+ ${ch.after}`);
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
      console.log(`  ~ ${label}: changed since read, skipped`);
      continue;
    }
    tally.saved++;
    console.log(`  ✓ ${label}: hits ${c.hits} → ${hitsAfter} (${res.changes.length} sentences)`);
  }
  console.log(
    `\nSummary: ${apply ? `saved ${tally.saved}` : `would change ${tally.changed}`} chapters, ` +
      `${tally.sentences} sentences (hits ${tally.hitsBefore} → ${tally.hitsAfter}) · ` +
      `no dash pair to fix ${tally.unchanged} · rejected ${tally.rejected}` +
      `${apply ? ` · changed since read ${tally.stale}` : ""}`,
  );
  await disconnect();
}

if (process.argv[1]?.endsWith("psychenomicon-dash-pass.ts")) {
  run(process.argv.includes("--apply")).catch(async (e) => {
    console.error(e);
    await disconnect();
    process.exit(1);
  });
}
