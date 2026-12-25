import { describe, expect, it, vi } from "vitest";
import {
  CodexClient,
  EpisodeWatcher,
  codexPrompt,
  keywords,
  metaDescription,
  parseFeed,
  sourceList,
  type FeedItem,
} from "../lib/codex.js";

const FEED = `<?xml version="1.0"?><rss><channel>
    <item>
      <title><![CDATA[Take 3   Q 45 Sacrafice]]></title>
      <link>https://cultcodex.me/episodes/take-3</link>
      <pubDate>Thu, 24 Dec 2026 02:44:04 GMT</pubDate>
    </item>
    <item>
      <title><![CDATA[Simulation Night]]></title>
      <link>https://cultcodex.me/episodes/simulation-night</link>
      <description><![CDATA[Psyche and guests argue the simulation is leaking.]]></description>
    </item>
</channel></rss>`;

describe("codex helpers", () => {
  it("picks content words from a question", () => {
    expect(keywords("What did Psyche say about the simulation theory and Joe Shipley?")).toEqual([
      "simulation",
      "shipley",
      "theory",
    ]);
  });

  it("parses the episode feed", () => {
    expect(parseFeed(FEED)).toEqual([
      { title: "Take 3 Q 45 Sacrafice", url: "https://cultcodex.me/episodes/take-3", description: undefined, pubDate: "Thu, 24 Dec 2026 02:44:04 GMT" },
      {
        title: "Simulation Night",
        url: "https://cultcodex.me/episodes/simulation-night",
        description: "Psyche and guests argue the simulation is leaking.",
        pubDate: undefined,
      },
    ]);
  });

  it("reads a page's meta description and decodes entities", () => {
    expect(metaDescription('<head><meta name="description" content="Red&#x27;s &quot;grandmother&quot; &amp; more"/></head>')).toBe(
      `Red's "grandmother" & more`,
    );
    expect(metaDescription("<head></head>")).toBeUndefined();
  });

  it("numbers sources in the prompt and the link list", () => {
    const sources = [{ title: "Simulation [Theory]", url: "https://cultcodex.me/lore/simulation-theory", type: "lore", description: "Reality is constructed." }];
    expect(codexPrompt("is it real?", sources)).toBe(
      "Sources:\n[1] (lore) Simulation [Theory] — https://cultcodex.me/lore/simulation-theory\nReality is constructed.\n\nQuestion: is it real?",
    );
    expect(sourceList(sources)).toBe("[1] [Simulation Theory](<https://cultcodex.me/lore/simulation-theory>)");
  });
});

describe("CodexClient.research", () => {
  it("merges title search with matching recent episodes, deduped, with descriptions", async () => {
    const fetchImpl = vi.fn(async (input: URL) => {
      const u = new URL(input);
      if (u.pathname === "/api/search/suggest") {
        const q = u.searchParams.get("q");
        return Response.json(
          q === "simulation"
            ? [
                { label: "Simulation Theory", href: "/lore/simulation-theory", type: "lore" },
                { label: "Simulation Night", href: "/episodes/simulation-night", type: "episode" },
              ]
            : [],
        );
      }
      if (u.pathname === "/feed.xml") return new Response(FEED);
      if (u.pathname === "/lore/simulation-theory") return new Response('<meta name="description" content="Reality is constructed."/>');
      return new Response("missing", { status: 404 });
    });
    const codex = new CodexClient("https://cultcodex.me", fetchImpl as unknown as typeof fetch);
    const sources = await codex.research("Is the simulation real?");
    expect(sources).toEqual([
      { title: "Simulation Theory", url: "https://cultcodex.me/lore/simulation-theory", type: "lore", description: "Reality is constructed." },
      {
        title: "Simulation Night",
        url: "https://cultcodex.me/episodes/simulation-night",
        type: "episode",
        description: undefined,
      },
    ]);
  });

  it("still answers when the feed is down", async () => {
    const fetchImpl = vi.fn(async (input: URL) =>
      new URL(input).pathname === "/api/search/suggest"
        ? Response.json([{ label: "Ghost", href: "/people/ghost", type: "person" }])
        : new Response("down", { status: 503 }),
    );
    const sources = await new CodexClient("https://cultcodex.me", fetchImpl as unknown as typeof fetch).research("ghost");
    expect(sources.map((s) => s.url)).toEqual(["https://cultcodex.me/people/ghost"]);
  });
});

describe("EpisodeWatcher", () => {
  it("stays quiet on the first poll, then reports only new episodes, oldest first", async () => {
    const ep = (n: number): FeedItem => ({ title: `Ep ${n}`, url: `https://cultcodex.me/episodes/${n}` });
    let feed = [ep(2), ep(1)];
    const watcher = new EpisodeWatcher({ latest: async () => feed });
    expect(await watcher.poll()).toEqual([]);
    expect(await watcher.poll()).toEqual([]);
    feed = [ep(4), ep(3), ep(2), ep(1)];
    expect(await watcher.poll()).toEqual([ep(3), ep(4)]);
    expect(await watcher.poll()).toEqual([]);
  });
});
