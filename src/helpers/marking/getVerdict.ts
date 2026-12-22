import type { Marking } from "./markingSchema.ts";

export type Verdict = "correct" | "minor-slip" | "incorrect";

/**
 * Derives the verdict from the errors. The model does not return a verdict,
 * so the verdict and the errors cannot contradict each other.
 */
export const getVerdict = ({ errors }: Pick<Marking, "errors">): Verdict => {
  if (errors.length === 0) return "correct";
  return errors.some(({ severity }) => severity === "major")
    ? "incorrect"
    : "minor-slip";
};
