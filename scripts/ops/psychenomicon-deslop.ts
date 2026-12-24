/**
 * Line-edit AI writing tics out of the worst Psychenomicon chapters.
 *
 * Scope: chapters with at least MIN_HITS findSlop() hits (the audit's 6-9 and 10+
 * buckets), worst first. Each chapter gets the same rewrite prompt and guards as
 * /api/admin/psychenomicon/deslop (src/lib/psychenomicon-slop.ts).
 *
 * Read-only by default: rewrites the SAMPLE worst chapters and prints them
 * before/after, so the edit can be judged before anything is saved. The -apply
 * wrapper rewrites every chapter in scope and saves the ones that pass the
 * guards. Saved text is a fresh rewrite, not the one the dry run printed.
 * The Run DB Script job times out at 30 minutes, about 4 of them spent on
 * setup, so apply stops starting new chapters after TIME_BUDGET_MS and cuts
 * off Gemini calls still running at HARD_STOP_MS; a rerun picks up the rest. Chapters updated
 * after PASS_STARTED are left out, so a chapter still at MIN_HITS after its
 * edit is not edited again on the next run. Pages revalidate within 5 minutes.
 */
import OpenAI from "openai";
import { getPrisma, disconnect } from "../ingest/lib";
import { enrichComplete } from "../../src/lib/enrichment-llm";
import { openRouterBaseURL } from "../../src/lib/openrouter-url";
import {
  checkRewrite,
  DESLOP_SYSTEM_PROMPT,
  findSlop,
  parseRewrite,
  type ChapterProse,
} from "../../src/lib/psychenomicon-slop";

const MIN_HITS = 6;
const SAMPLE = 10;
const CONCURRENCY = 5;
const TIME_BUDGET_MS = 18 * 60_000;
const HARD_STOP_MS = 22 * 60_000;
// Set by an apply run: no Gemini request or retry wait runs past it.
let hardStop = Infinity;
// Set before the first apply run. Anything updated after it has already been
// through this pass (or was written under the new style rules).
const PASS_STARTED = new Date("2026-09-28T02:20:00Z");

interface ChapterRow extends ChapterProse {
  id: string;
  chapterNumber: number;
  title: string;
  updatedAt: Date;
}

function allText(c: ChapterProse): string {
  return [c.canonText, c.interpretationText, c.mythicText, ...c.emergingSignals].join("\n\n");
}

/** Chapters at or above minHits, worst first. */
export function pickChapters<T extends ChapterProse>(rows: T[], minHits = MIN_HITS): Array<T & { hits: number }> {
  return rows
    .map((r) => ({ ...r, hits: findSlop(allText(r)).length }))
    .filter((r) => r.hits >= minHits)
    .sort((a, b) => b.hits - a.hits);
}

type Outcome =
  | { ok: true; after: ChapterProse; hitsAfter: number }
  | { ok: false; problems: string[] };

async function rewrite(c: ChapterRow): Promise<Outcome> {
  const before: ChapterProse = {
    canonText: c.canonText,
    interpretationText: c.interpretationText,
    mythicText: c.mythicText,
    emergingSignals: c.emergingSignals,
  };
  const raw = await complete(
    DESLOP_SYSTEM_PROMPT,
    `Chapter ${c.chapterNumber}: "${c.title}"\n\n${JSON.stringify(before)}`,
  );
  const parsed = parseRewrite(raw);
  if (!parsed) return { ok: false, problems: ["model returned invalid JSON"] };
  const problems = checkRewrite(before, parsed);
  if (problems.length) return { ok: false, problems };
  const after = parsed as ChapterProse;
  return { ok: true, after, hitsAfter: findSlop(allText(after)).length };
}

// OpenRouter names Claude models differently from Anthropic's API, and the
// newest names can't be checked from here, so try them in order and keep
// the first that answers. Sonnet only: the 10+ pass ran on Opus 5, but for the
// milder 6-9 chapters a line edit doesn't need it, and Sonnet 5.5 costs 2.5x
// less ($2/$10 vs $5/$25 per MTok).
const OPENROUTER_MODELS = [
  "anthropic/claude-sonnet-5.5",
  "anthropic/claude-sonnet-5",
  "anthropic/claude-sonnet-4.5",
];

function openRouterClient(): OpenAI {
  return new OpenAI({
    apiKey: process.env.OPENROUTER_API_KEY,
    baseURL: openRouterBaseURL(process.env.OPENROUTER_BASE_URL),
    defaultHeaders: { "HTTP-Referer": "https://cultcodex.me" },
  });
}

async function pickOpenRouterModel(client: OpenAI): Promise<string> {
  const failures: string[] = [];
  for (const model of OPENROUTER_MODELS) {
    try {
      await client.chat.completions.create({ model, max_tokens: 5, messages: [{ role: "user", content: "ok" }] });
      return model;
    } catch (e) {
      failures.push(`${model}: ${e instanceof Error ? e.message.slice(0, 120) : String(e)}`);
    }
  }
  throw new Error(`no OpenRouter Claude model answered:\n  ${failures.join("\n  ")}`);
}

// Gemini's free tier, used when GEMINI_API_KEY is present (OpenRouter's balance
// ran out). Model names change often, so try newest first and keep the first
// that answers; GEMINI_MODEL overrides.
const GEMINI_MODELS = ["gemini-3.5-flash", "gemini-3.5-flash-lite"];
const GEMINI_URL = "https://generativelanguage.googleapis.com/v1beta/models";

async function geminiCall(model: string, body: object, key: string): Promise<string> {
  // The free tier allows a few requests a minute and is often overloaded: wait
  // out a 429 or 5xx a few times. A 429 that persists is reported as exhausted
  // so the run stops (it is usually the daily cap).
  // None of it runs past hardStop, so an apply run ends inside the job limit.
  for (let attempt = 0; ; attempt++) {
    const left = hardStop - Date.now();
    if (left <= 0) throw new Error("gemini: time budget reached");
    const res = await fetch(`${GEMINI_URL}/${model}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(Math.min(180_000, left)),
    });
    const wait = 15_000 * (attempt + 1);
    if ((res.status === 429 || res.status >= 500) && attempt < 3 && Date.now() + wait < hardStop - 60_000) {
      await new Promise((r) => setTimeout(r, wait));
      continue;
    }
    if (!res.ok) {
      const err = (await res.text()).replaceAll(key, "[REDACTED]").slice(0, 160);
      throw new Error(`gemini ${res.status}${res.status === 429 ? " quota exhausted" : ""}: ${err}`);
    }
    const data = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string; thought?: boolean }> } }>;
    };
    return (data.candidates?.[0]?.content?.parts ?? [])
      .filter((p) => !p.thought)
      .map((p) => p.text ?? "")
      .join("");
  }
}

async function pickGeminiModel(key: string): Promise<string> {
  const failures: string[] = [];
  for (const model of GEMINI_MODELS) {
    try {
      await geminiCall(model, { contents: [{ role: "user", parts: [{ text: "ok" }] }] }, key);
      return model;
    } catch (e) {
      failures.push(`${model}: ${e instanceof Error ? e.message.slice(0, 120) : String(e)}`);
    }
  }
  throw new Error(`no Gemini model answered:\n  ${failures.join("\n  ")}`);
}

type Complete = (system: string, user: string) => Promise<string>;
let complete: Complete = (system, user) => enrichComplete({ system, user, maxTokens: 8000 });

/**
 * Gemini when its key is present (free tier), then OpenRouter (the Anthropic
 * balance ran out), else Anthropic. Both are called directly: enrichComplete's
 * ladder would try the empty Anthropic account first.
 */
async function chooseProvider(): Promise<string> {
  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  if (geminiKey) {
    let model = process.env.GEMINI_MODEL ?? (await pickGeminiModel(geminiKey));
    // Flash's free daily cap is small: once it is used up, carry on with the
    // next model in the list (Flash-Lite) instead of stopping the run.
    const fallbacks = process.env.GEMINI_MODEL ? [] : GEMINI_MODELS.slice(GEMINI_MODELS.indexOf(model) + 1);
    complete = async (system, user) => {
      const body = {
        systemInstruction: { parts: [{ text: system }] },
        contents: [{ role: "user", parts: [{ text: user }] }],
        // Thinking tokens count against this cap, so leave room past the ~8k reply.
        generationConfig: { maxOutputTokens: 24000, responseMimeType: "application/json" },
      };
      for (;;) {
        const tried = model;
        try {
          return await geminiCall(tried, body, geminiKey);
        } catch (e) {
          if (!(e instanceof Error && isOutOfCredit(e.message))) throw e;
          // Another worker may have switched already; otherwise switch now.
          if (model === tried) {
            const next = fallbacks.shift();
            if (!next) throw e;
            console.log(`  … ${tried} daily quota used up, switching to ${next}`);
            model = next;
          }
        }
      }
    };
    return `gemini · ${model}${fallbacks.length ? ` (then ${fallbacks.join(", ")})` : ""}`;
  }
  if (process.env.OPENROUTER_API_KEY) {
    const client = openRouterClient();
    const model = process.env.OPENROUTER_MODEL ?? (await pickOpenRouterModel(client));
    complete = async (system, user) => {
      const c = await client.chat.completions.create({
        model,
        max_tokens: 8000,
        messages: [
          { role: "system", content: system },
          { role: "user", content: user },
        ],
      });
      return c.choices[0]?.message?.content ?? "";
    };
    return `openrouter · ${model}`;
  }
  process.env.ENRICHMENT_PROVIDER ??= "anthropic";
  return process.env.ENRICHMENT_PROVIDER;
}

/** Anthropic's, OpenRouter's and Gemini's out-of-credit errors; each means every later call fails too. */
export function isOutOfCredit(message: string): boolean {
  return /credit balance is too low|insufficient credits|\b402\b|quota exhausted/i.test(message);
}

const label = (c: { chapterNumber: number; title: string }) =>
  `CH.${String(c.chapterNumber).padStart(4, "0")} ${c.title}`;

export async function run(apply: boolean) {
  const provider = await chooseProvider();

  const prisma = getPrisma();
  const rows: ChapterRow[] = await prisma.psychenomiconChapter.findMany({
    select: {
      id: true, chapterNumber: true, title: true, updatedAt: true,
      canonText: true, interpretationText: true, mythicText: true, emergingSignals: true,
    },
  });
  const todo = pickChapters(rows.filter((r) => r.updatedAt < PASS_STARTED));
  const batch = apply ? todo : todo.slice(0, SAMPLE);

  console.log(
    `${apply ? "APPLY" : "DRY RUN (read-only)"}: ${todo.length} chapters with ${MIN_HITS}+ hits; ` +
      `${apply ? "rewriting all of them" : `rewriting the ${batch.length} worst as samples`} · model: ${provider}\n`,
  );

  const started = Date.now();
  if (apply) hardStop = started + HARD_STOP_MS;
  const tally = { saved: 0, rejected: 0, stale: 0, failed: 0, hitsBefore: 0, hitsAfter: 0 };
  let next = 0;
  let outOfCredit = false;

  const worker = async () => {
    while (!outOfCredit && next < batch.length && (!apply || Date.now() - started < TIME_BUDGET_MS)) {
      const c = batch[next++];
      try {
        const res = await rewrite(c);
        if (!res.ok) {
          tally.rejected++;
          console.log(`  ✗ ${label(c)}: rejected (${res.problems.join("; ")})`);
          continue;
        }
        tally.hitsBefore += c.hits;
        tally.hitsAfter += res.hitsAfter;
        if (!apply) {
          tally.saved++;
          const out = [`\n══ ${label(c)} · hits ${c.hits} → ${res.hitsAfter} ══`];
          for (const f of ["canonText", "interpretationText", "mythicText"] as const) {
            out.push(`\n── ${f} BEFORE ──\n${c[f]}\n\n── ${f} AFTER ──\n${res.after[f]}`);
          }
          out.push(`\n── emergingSignals BEFORE ──\n${c.emergingSignals.map((s) => `- ${s}`).join("\n")}`);
          out.push(`\n── emergingSignals AFTER ──\n${res.after.emergingSignals.map((s) => `- ${s}`).join("\n")}`);
          console.log(out.join("\n"));
          continue;
        }
        // Only overwrite the row we read: anything edited since is skipped.
        const { count } = await prisma.psychenomiconChapter.updateMany({
          where: { id: c.id, updatedAt: c.updatedAt },
          data: res.after,
        });
        if (count === 0) {
          tally.stale++;
          console.log(`  ~ ${label(c)}: changed since read, skipped`);
          continue;
        }
        tally.saved++;
        console.log(`  ✓ ${label(c)}: hits ${c.hits} → ${res.hitsAfter}`);
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        tally.failed++;
        console.log(`  ✗ ${label(c)}: ${message.slice(0, 200)}`);
        if (isOutOfCredit(message)) outOfCredit = true;
      }
    }
  };
  await Promise.all(Array.from({ length: CONCURRENCY }, worker));

  const left = batch.length - tally.saved - tally.rejected - tally.stale - tally.failed;
  console.log(
    `\nSummary: ${apply ? "saved" : "rewrote"} ${tally.saved} (hits ${tally.hitsBefore} → ${tally.hitsAfter}) · ` +
      `rejected by guards ${tally.rejected} · ${apply ? `changed since read ${tally.stale} · ` : ""}failed ${tally.failed} · ` +
      `not reached ${left}${outOfCredit ? " (stopped: out of credit)" : left ? " (run again to continue)" : ""}`,
  );
  await disconnect();
}

if (process.argv[1]?.endsWith("psychenomicon-deslop.ts")) {
  run(process.argv.includes("--apply")).catch(async (e) => {
    console.error(e);
    await disconnect();
    process.exit(1);
  });
}
