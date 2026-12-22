export const defaultMarkingModel = "anthropic/claude-haiku-5.5";

export type MarkingEffort = "low" | "medium" | "high";

/** Low effort gave wrong verdicts in the evaluation. High adds about 0.2 s. */
export const defaultMarkingEffort: MarkingEffort = "high";
