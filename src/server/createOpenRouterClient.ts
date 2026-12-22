import Anthropic from "@anthropic-ai/sdk";

/** Creates a client for OpenRouter's Anthropic-compatible API. */
export const createOpenRouterClient = (apiKey: string) =>
  new Anthropic({
    baseURL: "https://openrouter.ai/api",
    // OpenRouter reads the key from the Authorization header. The null stops
    // the SDK from also sending an ANTHROPIC_API_KEY from the environment.
    authToken: apiKey,
    apiKey: null,
    // The user waits for the answer and can retry, so fail early.
    timeout: 30_000,
    maxRetries: 1,
  });
