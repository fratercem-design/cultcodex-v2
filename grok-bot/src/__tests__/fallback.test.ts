import { describe, expect, it, vi } from "vitest";
import { shouldFallBack, streamWithFallback, type ChatProvider } from "../lib/fallback.js";
import { GrokClient, GrokError } from "../lib/grok.js";

function provider(label: string, behaviour: string[] | Error, afterParts?: Error): ChatProvider & { calls: number } {
  const p = {
    label,
    chatModel: `${label}-model`,
    calls: 0,
    async *streamChat() {
      p.calls++;
      if (behaviour instanceof Error) throw behaviour;
      for (const part of behaviour) yield part;
      if (afterParts) throw afterParts;
    },
  };
  return p;
}

async function collect(gen: AsyncGenerator<string>) {
  let text = "";
  for await (const d of gen) text += d;
  return text;
}

const messages = [{ role: "user" as const, content: "hi" }];

describe("shouldFallBack", () => {
  it("retries key, credit, rate-limit, missing-model and outage errors", () => {
    for (const status of [401, 402, 403, 404, 429, 500, 503]) expect(shouldFallBack(new GrokError("x", status))).toBe(true);
  });

  it("does not retry bad requests or our own timeout", () => {
    expect(shouldFallBack(new GrokError("x", 400))).toBe(false);
    expect(shouldFallBack(new GrokError("x", 422))).toBe(false);
    expect(shouldFallBack(new GrokError("empty stream"))).toBe(false);
    expect(shouldFallBack(new DOMException("timed out", "TimeoutError"))).toBe(false);
  });

  it("retries network failures", () => {
    expect(shouldFallBack(new TypeError("fetch failed"))).toBe(true);
  });
});

describe("streamWithFallback", () => {
  it("uses the first provider when it works", async () => {
    const xai = provider("xAI", ["Hel", "lo"]);
    const hf = provider("Hugging Face", ["nope"]);
    const onProvider = vi.fn();
    expect(await collect(streamWithFallback([xai, hf], messages, {}, onProvider))).toBe("Hello");
    expect(hf.calls).toBe(0);
    expect(onProvider).toHaveBeenCalledExactlyOnceWith(xai);
  });

  it("falls back when xAI is rate-limited or out of credit", async () => {
    for (const status of [429, 402]) {
      const xai = provider("xAI", new GrokError("xAI busy", status));
      const hf = provider("Hugging Face", ["from ", "HF"]);
      const onProvider = vi.fn();
      expect(await collect(streamWithFallback([xai, hf], messages, {}, onProvider))).toBe("from HF");
      expect(onProvider).toHaveBeenCalledExactlyOnceWith(hf);
    }
  });

  it("does not fall back on a bad request", async () => {
    const hf = provider("Hugging Face", ["x"]);
    const err = await collect(streamWithFallback([provider("xAI", new GrokError("bad", 400)), hf], messages, {})).catch((e) => e);
    expect(err.status).toBe(400);
    expect(hf.calls).toBe(0);
  });

  it("never stitches two models into one reply", async () => {
    const xai = provider("xAI", ["half a "], new GrokError("dropped", 503));
    const hf = provider("Hugging Face", ["whole reply"]);
    const err = await collect(streamWithFallback([xai, hf], messages, {})).catch((e) => e);
    expect(err.status).toBe(503);
    expect(hf.calls).toBe(0);
  });

  it("throws the last error when every provider fails", async () => {
    const err = await collect(
      streamWithFallback([provider("xAI", new GrokError("a", 503)), provider("Hugging Face", new GrokError("b", 402, "Hugging Face"))], messages, {}),
    ).catch((e) => e);
    expect(err).toMatchObject({ status: 402, provider: "Hugging Face" });
  });

  it("drives the real client against the Hugging Face router", async () => {
    const fetchImpl = vi.fn(async (url: string) =>
      new URL(url).hostname === "api.x.ai"
        ? new Response(JSON.stringify({ error: { message: "no credits" } }), { status: 402 })
        : new Response('data: {"choices":[{"delta":{"content":"open model"}}]}\n\ndata: [DONE]\n\n', { status: 200 }),
    );
    const f = fetchImpl as unknown as typeof fetch;
    const xai = new GrokClient({ apiKey: "x", baseUrl: "https://api.x.ai/v1", chatModel: "grok", imageModel: "i", fetchImpl: f });
    const hf = new GrokClient({
      apiKey: "hf_t",
      baseUrl: "https://router.huggingface.co/v1",
      chatModel: "openai/gpt-oss-120b",
      imageModel: "i",
      label: "Hugging Face",
      fetchImpl: f,
    });
    expect(await collect(streamWithFallback([xai, hf], messages, {}))).toBe("open model");
    const [url, init] = fetchImpl.mock.calls[1] as unknown as [string, RequestInit];
    expect(url).toBe("https://router.huggingface.co/v1/chat/completions");
    expect((init.headers as Record<string, string>).Authorization).toBe("Bearer hf_t");
    expect(JSON.parse(init.body as string).model).toBe("openai/gpt-oss-120b");
  });

  it("names the provider in its errors", async () => {
    const fetchImpl = vi.fn(async () => new Response("{}", { status: 429 })) as unknown as typeof fetch;
    const hf = new GrokClient({ apiKey: "k", baseUrl: "https://router.huggingface.co/v1", chatModel: "m", imageModel: "i", label: "Hugging Face", fetchImpl });
    const err = await hf.chat(messages).catch((e) => e);
    expect(err).toMatchObject({ provider: "Hugging Face", status: 429 });
    expect(err.message).toMatch(/^Hugging Face 429/);
  });
});
