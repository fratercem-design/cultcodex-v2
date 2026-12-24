// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";
import { hasEnrichmentProvider } from "@/lib/enrichment-llm";

const KEYS = [
  "AWS_ACCESS_KEY_ID",
  "AWS_SECRET_ACCESS_KEY",
  "ANTHROPIC_API_KEY",
  "ANTHROPIC_AUTH_TOKEN",
  "OPENROUTER_API_KEY",
  "GROQ_API_KEY",
  "MISTRAL_API_KEY",
  "HUGGINGFACE_API_KEY",
  "HF_TOKEN",
  "ENRICHMENT_PROVIDER",
] as const;

const saved = Object.fromEntries(KEYS.map((k) => [k, process.env[k]]));

function clearAll() {
  for (const k of KEYS) delete process.env[k];
}

afterEach(() => {
  for (const k of KEYS) {
    if (saved[k] === undefined) delete process.env[k];
    else process.env[k] = saved[k];
  }
});

describe("hasEnrichmentProvider", () => {
  it("is false with no provider credentials", () => {
    clearAll();
    expect(hasEnrichmentProvider()).toBe(false);
  });

  it("accepts a direct Anthropic key without AWS (the Fly setup)", () => {
    clearAll();
    process.env.ANTHROPIC_API_KEY = "sk-test";
    expect(hasEnrichmentProvider()).toBe(true);
  });

  it("accepts a Hugging Face token alone", () => {
    clearAll();
    process.env.HF_TOKEN = "hf-test";
    expect(hasEnrichmentProvider()).toBe(true);
  });

  it("accepts OpenRouter alone", () => {
    clearAll();
    process.env.OPENROUTER_API_KEY = "or-test";
    expect(hasEnrichmentProvider()).toBe(true);
  });

  it("needs both AWS keys for Bedrock", () => {
    clearAll();
    process.env.AWS_ACCESS_KEY_ID = "id";
    expect(hasEnrichmentProvider()).toBe(false);
    process.env.AWS_SECRET_ACCESS_KEY = "secret";
    expect(hasEnrichmentProvider()).toBe(true);
  });
});

describe("enrichComplete", () => {
  it("reports every tier's failure, Anthropic's first, not just Bedrock's", async () => {
    vi.resetModules();
    vi.doMock("@anthropic-ai/sdk", () => ({
      default: class {
        messages = { create: () => Promise.reject(new Error("credit balance is too low")) };
      },
    }));
    vi.doMock("@anthropic-ai/bedrock-sdk", () => ({
      default: class {
        messages = {
          create: () => Promise.reject(new Error("Failed to resolve AWS credentials from the credential provider chain.")),
        };
      },
    }));
    clearAll();
    process.env.ANTHROPIC_API_KEY = "sk-test";
    const { enrichComplete } = await import("@/lib/enrichment-llm");

    const err = await enrichComplete({ system: "s", user: "u", maxTokens: 10 }).catch((e: Error) => e);
    expect(err).toBeInstanceOf(Error);
    const msg = (err as Error).message;
    expect(msg.startsWith("anthropic: credit balance is too low")).toBe(true);
    expect(msg).toContain("bedrock: Failed to resolve AWS credentials");

    vi.doUnmock("@anthropic-ai/sdk");
    vi.doUnmock("@anthropic-ai/bedrock-sdk");
  });
});

describe("paidFallbackComplete", () => {
  it("falls through a failing Anthropic key to OpenRouter", async () => {
    vi.resetModules();
    vi.doMock("@anthropic-ai/sdk", () => ({
      default: class {
        messages = { create: () => Promise.reject(new Error("API key is invalid.")) };
      },
    }));
    vi.doMock("openai", () => ({
      default: class {
        chat = {
          completions: { create: () => Promise.resolve({ choices: [{ message: { content: "the answer" } }] }) },
        };
      },
    }));
    clearAll();
    process.env.ANTHROPIC_API_KEY = "sk-test";
    process.env.OPENROUTER_API_KEY = "or-test";
    const { paidFallbackComplete, hasPaidFallback } = await import("@/lib/enrichment-llm");

    expect(hasPaidFallback()).toBe(true);
    await expect(paidFallbackComplete({ system: "s", user: "u", maxTokens: 10 })).resolves.toBe("the answer");

    vi.doUnmock("@anthropic-ai/sdk");
    vi.doUnmock("openai");
  });

  it("tries Hugging Face before Anthropic credits", async () => {
    vi.resetModules();
    const anthropicCreate = vi.fn(() => Promise.resolve({ content: [{ type: "text", text: "claude" }] }));
    vi.doMock("@anthropic-ai/sdk", () => ({
      default: class {
        messages = { create: anthropicCreate };
      },
    }));
    const seen: Array<{ baseURL: string; model: string }> = [];
    vi.doMock("openai", () => ({
      default: class {
        baseURL: string;
        constructor(opts: { baseURL: string }) {
          this.baseURL = opts.baseURL;
        }
        chat = {
          completions: {
            create: (req: { model: string }) => {
              seen.push({ baseURL: this.baseURL, model: req.model });
              return Promise.resolve({ choices: [{ message: { content: "open model" } }] });
            },
          },
        };
      },
    }));
    clearAll();
    process.env.HF_TOKEN = "hf-test";
    process.env.ANTHROPIC_API_KEY = "sk-test";
    const { paidFallbackComplete, hasPaidFallback } = await import("@/lib/enrichment-llm");

    expect(hasPaidFallback()).toBe(true);
    await expect(paidFallbackComplete({ system: "s", user: "u", maxTokens: 10 })).resolves.toBe("open model");
    expect(seen).toEqual([{ baseURL: "https://router.huggingface.co/v1", model: "openai/gpt-oss-120b" }]);
    expect(anthropicCreate).not.toHaveBeenCalled();

    vi.doUnmock("@anthropic-ai/sdk");
    vi.doUnmock("openai");
  });

  it("is unavailable with only Groq or AWS configured", async () => {
    clearAll();
    process.env.GROQ_API_KEY = "gsk-test";
    process.env.AWS_ACCESS_KEY_ID = "id";
    process.env.AWS_SECRET_ACCESS_KEY = "secret";
    const { hasPaidFallback } = await import("@/lib/enrichment-llm");
    expect(hasPaidFallback()).toBe(false);
  });
});
