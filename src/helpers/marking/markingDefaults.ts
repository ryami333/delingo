export const defaultMarkingModel = "anthropic/claude-haiku-5.5";

/** Lets OpenRouter pick the provider. */
export const anyMarkingProvider = "any";

/** The fastest endpoint for this model from Berlin. */
export const defaultMarkingProvider = "google-vertex/europe";

export type MarkingEffort = "low" | "medium" | "high";

/**
 * In the evaluation, medium was as accurate as high and faster. Low failed
 * some right answers.
 */
export const defaultMarkingEffort: MarkingEffort = "medium";
