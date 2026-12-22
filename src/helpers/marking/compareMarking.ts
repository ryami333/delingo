import { getVerdict } from "./getVerdict.ts";
import type { MarkingCase } from "./markingCases.ts";
import type { Marking } from "./markingSchema.ts";

/** Returns the differences between a marking and the expected one. */
export const compareMarking = ({
  markingCase: { attempt, verdict, corrected, categories },
  marking,
}: {
  markingCase: MarkingCase;
  marking: Marking;
}): string[] => {
  const problems: string[] = [];

  const actualVerdict = getVerdict(marking);
  if (actualVerdict !== verdict) {
    problems.push(`verdict: expected ${verdict}, got ${actualVerdict}`);
  }

  const answer = marking.correctedAnswer.trim().replace(/[.!?]$/, "");
  if (corrected && !corrected.includes(answer)) {
    problems.push(
      `corrected answer: expected "${corrected.join('" or "')}", got "${answer}"`,
    );
  }

  if (categories) {
    const actual = marking.errors.map(({ category }) => category);
    const unmatched = [...actual];
    const missing = categories.filter((accepted) => {
      const index = unmatched.findIndex((item) => accepted.includes(item));
      if (index === -1) return true;
      unmatched.splice(index, 1);
      return false;
    });
    if (missing.length > 0 || unmatched.length > 0) {
      const expected = categories.map((accepted) => accepted.join("/"));
      problems.push(
        `errors: expected [${expected.join(", ")}], got [${actual.join(", ")}]`,
      );
    }
  }

  for (const { quote } of marking.errors) {
    if (!attempt.includes(quote)) {
      problems.push(`quote: "${quote}" is not in the answer`);
    }
  }
  return problems;
};
