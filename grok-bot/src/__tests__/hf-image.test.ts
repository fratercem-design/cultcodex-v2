import { describe, expect, it, vi } from "vitest";
import { HfImageClient } from "../lib/hf-image.js";

describe("HfImageClient", () => {
  it("asks Hugging Face to route the model and returns the bytes", async () => {
    const textToImage = vi.fn(async () => new Blob([new Uint8Array([137, 80, 78, 71])], { type: "image/png" }));
    const signal = AbortSignal.timeout(1000);
    const image = await new HfImageClient("hf_t", "black-forest-labs/FLUX.1-schnell", { textToImage }).imagine("a cat", signal);
    expect([...image]).toEqual([137, 80, 78, 71]);
    expect(textToImage).toHaveBeenCalledWith(
      { provider: "auto", model: "black-forest-labs/FLUX.1-schnell", inputs: "a cat" },
      { signal },
    );
  });
});
