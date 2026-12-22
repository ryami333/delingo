import type { ProblemPart } from "../problems/AbstractProblem";

/**
 * Returns the English text of a problem as the user sees it, for example
 * "you (informal, plural) jump behind the car".
 */
export const describeProblem = (parts: ProblemPart[]): string =>
  parts
    .map(([word, entity]) =>
      "disambiguators" in entity && entity.disambiguators?.length
        ? `${word} (${entity.disambiguators.join(", ")})`
        : word,
    )
    .join(" ");
