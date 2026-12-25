/**
 * Read-only client for the public CultCodex site: title search, the episode
 * RSS feed, and page descriptions. No key needed.
 */

export interface CodexSource {
  title: string;
  url: string;
  type: string;
  description?: string;
}

export interface FeedItem {
  title: string;
  url: string;
  description?: string;
  pubDate?: string;
}

const STOPWORDS = new Set(
  ("about above after again against also been before being between both could does doing during each from have having here " +
    "into itself just more most other over same should some such than that their theirs them then there these they this those " +
    "through under until very what when where which while whom will with would your yours psyche episode episodes show talk " +
    "talked said says tell anything something ever").split(" "),
);

/** Up to `max` search words from a question: no stopwords, longest first. */
export function keywords(question: string, max = 4): string[] {
  const words = question.toLowerCase().match(/[\p{L}\p{N}'-]+/gu) ?? [];
  const unique = [...new Set(words.map((w) => w.replace(/^['-]+|['-]+$/g, "")))].filter(
    (w) => w.length >= 4 && !STOPWORDS.has(w),
  );
  return unique.sort((a, b) => b.length - a.length).slice(0, max);
}

export function decodeEntities(text: string): string {
  return text
    .replace(/&#x([0-9a-f]+);/gi, (_, h: string) => String.fromCodePoint(Number.parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d: string) => String.fromCodePoint(Number(d)))
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
}

/** The page's meta description, if it has one. */
export function metaDescription(html: string): string | undefined {
  const m =
    html.match(/<meta\s+name="description"\s+content="([^"]*)"/i) ??
    html.match(/<meta\s+property="og:description"\s+content="([^"]*)"/i);
  const text = m ? decodeEntities(m[1]).trim() : "";
  return text || undefined;
}

export function parseFeed(xml: string): FeedItem[] {
  const items: FeedItem[] = [];
  for (const block of xml.match(/<item>[\s\S]*?<\/item>/g) ?? []) {
    const field = (tag: string) => {
      const m = block.match(new RegExp(`<${tag}>(?:<!\\[CDATA\\[)?([\\s\\S]*?)(?:\\]\\]>)?</${tag}>`));
      return m ? m[1].trim() : undefined;
    };
    const title = field("title");
    const url = field("link");
    if (!title || !url) continue;
    items.push({ title: title.replace(/\s+/g, " "), url, description: field("description"), pubDate: field("pubDate") });
  }
  return items;
}

const TIMEOUT_MS = 10_000;

export class CodexClient {
  private readonly fetch: typeof fetch;

  constructor(
    readonly baseUrl: string,
    fetchImpl?: typeof fetch,
  ) {
    this.fetch = fetchImpl ?? fetch;
  }

  private async get(path: string): Promise<Response> {
    const res = await this.fetch(new URL(path, this.baseUrl), {
      headers: { "User-Agent": "grok-bot (CultCodex Discord)" },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) throw new Error(`CultCodex ${res.status} for ${path}`);
    return res;
  }

  /** Title matches across episodes, people, lore and topics. */
  async suggest(query: string): Promise<CodexSource[]> {
    const res = await this.get(`/api/search/suggest?q=${encodeURIComponent(query)}`);
    const rows = (await res.json()) as { label: string; href: string; type: string }[];
    return rows.map((r) => ({ title: r.label, url: new URL(r.href, this.baseUrl).toString(), type: r.type }));
  }

  /** The newest published episodes, newest first. */
  async latest(): Promise<FeedItem[]> {
    return parseFeed(await (await this.get("/feed.xml")).text());
  }

  async describe(url: string): Promise<string | undefined> {
    return metaDescription(await (await this.get(url)).text());
  }

  /**
   * Gathers up to `max` archive pages relevant to a question: title search on
   * the question and its key words, plus recent episodes whose title or summary
   * mentions them. Each source gets its page description.
   */
  async research(question: string, max = 6): Promise<CodexSource[]> {
    const words = keywords(question);
    const queries = [question.slice(0, 80), ...words];
    const [searches, feed] = await Promise.all([
      Promise.all(queries.map((q) => this.suggest(q).catch(() => [] as CodexSource[]))),
      this.latest().catch(() => [] as FeedItem[]),
    ]);
    const recent: CodexSource[] = feed
      .filter((f) => words.some((w) => `${f.title} ${f.description ?? ""}`.toLowerCase().includes(w)))
      .map((f) => ({ title: f.title, url: f.url, type: "episode", description: f.description }));

    const seen = new Set<string>();
    const sources = [...searches.flat(), ...recent].filter((s) => !seen.has(s.url) && seen.add(s.url)).slice(0, max);
    await Promise.all(
      sources.map(async (s) => {
        if (!s.description) s.description = await this.describe(s.url).catch(() => undefined);
      }),
    );
    return sources;
  }
}

/**
 * Remembers which feed items it has seen. The first poll only records the
 * current feed, so a restart never re-announces old episodes.
 */
export class EpisodeWatcher {
  private seen: Set<string> | null = null;

  constructor(private readonly codex: Pick<CodexClient, "latest">) {}

  /** New episodes since the last poll, oldest first. */
  async poll(): Promise<FeedItem[]> {
    const items = await this.codex.latest();
    if (!this.seen) {
      this.seen = new Set(items.map((i) => i.url));
      return [];
    }
    const fresh = items.filter((i) => !this.seen!.has(i.url));
    for (const i of fresh) this.seen.add(i.url);
    return fresh.reverse();
  }
}

export const CODEX_RULES =
  "You are answering from the CultCodex archive of the Cult of Psyche livestream show. Use ONLY the numbered " +
  "sources provided. Cite them inline as [1], [2]. If they don't answer the question, say what they do cover " +
  "and suggest searching cultcodex.me. Never invent episodes, quotes or guests. Keep it under 200 words.";

/** The user turn for an archive question: the numbered sources, then the question. */
export function codexPrompt(question: string, sources: CodexSource[]): string {
  const list = sources
    .map((s, i) => `[${i + 1}] (${s.type}) ${s.title} — ${s.url}${s.description ? `\n${s.description}` : ""}`)
    .join("\n\n");
  return `Sources:\n${list}\n\nQuestion: ${question}`;
}

/** Markdown source list; <> around links stops Discord from unfurling every one. */
export function sourceList(sources: CodexSource[]): string {
  return sources.map((s, i) => `[${i + 1}] [${s.title.replace(/[[\]]/g, "")}](<${s.url}>)`).join("\n");
}
