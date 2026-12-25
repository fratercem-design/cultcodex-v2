import { InferenceClient } from "@huggingface/inference";

export interface TextToImageApi {
  textToImage(
    args: { provider: "auto"; model: string; inputs: string },
    options?: { signal?: AbortSignal },
  ): Promise<Blob>;
}

/**
 * Image generation through Hugging Face Inference Providers. "auto" lets
 * Hugging Face pick a live provider for the model (fal-ai, Replicate, …),
 * billed to the token owner's Hugging Face credits.
 */
export class HfImageClient {
  private readonly api: TextToImageApi;

  constructor(
    token: string,
    readonly model: string,
    api?: TextToImageApi,
  ) {
    this.api = api ?? (new InferenceClient(token) as unknown as TextToImageApi);
  }

  async imagine(prompt: string, signal?: AbortSignal): Promise<Buffer> {
    const blob = await this.api.textToImage({ provider: "auto", model: this.model, inputs: prompt }, { signal });
    return Buffer.from(await blob.arrayBuffer());
  }
}
