import { GrokError, type ChatMessage } from "./grok.js";

export interface ChatProvider {
  label: string;
  chatModel: string;
  streamChat(messages: ChatMessage[], opts?: { temperature?: number; signal?: AbortSignal }): AsyncGenerator<string>;
}

/**
 * True when another provider might succeed where this one failed: a rejected
 * or exhausted key, rate limiting, a missing model, an outage, or a network
 * failure. Our own timeout is not retried: the next provider would get no time.
 */
export function shouldFallBack(err: unknown): boolean {
  if (err instanceof GrokError) {
    if (err.status === undefined) return false;
    return [401, 402, 403, 404, 429].includes(err.status) || err.status >= 500;
  }
  return err instanceof TypeError; // fetch() network failure
}

/**
 * Streams from the first provider that works. A provider is skipped only if it
 * fails before sending any text, so a reply is never stitched from two models.
 * `onProvider` is called once, with the provider that answers.
 */
export async function* streamWithFallback(
  providers: ChatProvider[],
  messages: ChatMessage[],
  opts: { temperature?: number; signal?: AbortSignal },
  onProvider?: (provider: ChatProvider) => void,
): AsyncGenerator<string> {
  let lastErr: unknown = new Error("No chat provider configured");
  for (const provider of providers) {
    let started = false;
    try {
      for await (const delta of provider.streamChat(messages, opts)) {
        if (!started) {
          started = true;
          onProvider?.(provider);
        }
        yield delta;
      }
      if (!started) onProvider?.(provider);
      return;
    } catch (err) {
      if (started || !shouldFallBack(err)) throw err;
      lastErr = err;
      console.warn(`${provider.label} failed, trying the next provider:`, err instanceof Error ? err.message : err);
    }
  }
  throw lastErr;
}
