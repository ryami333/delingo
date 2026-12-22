import { NominalProblem } from "../problems/NominalProblem";
import { SubjectVerbWechselProblem } from "../problems/SubjectVerbWechselProblem";
import {
  findArtikel,
  findIntransitiveVerb,
  findNoun,
  findPronoun,
  findWechselPreposition,
} from "../testHelpers";
import { compareMarking } from "./compareMarking";
import { describeProblem } from "./describeProblem";
import { getVerdict } from "./getVerdict";
import { isReferenceAnswer } from "./isReferenceAnswer";
import { markingCases } from "./markingCases";
import type { MarkingError } from "./markingSchema";
import { splitAttempt } from "./splitAttempt";
import { describe, expect, test } from "vitest";

const error = (values: Partial<MarkingError> = {}): MarkingError => ({
  quote: "der",
  fix: "den",
  category: "case",
  severity: "major",
  reason: "",
  ...values,
});

describe("isReferenceAnswer", () => {
  test.each([
    ["Er sieht den Mann", "Er sieht den Mann"],
    ["  er sieht  den Mann. ", "Er sieht den Mann"],
    ["Der Mann", "der Mann"],
    // The same umlaut as two code points
    ["Er fa\u0308hrt", "Er fährt"],
    ["Ihr Haus", "ihr Haus"],
  ])("accepts %j for %j", (attempt, reference) => {
    expect(isReferenceAnswer({ attempt, reference })).toBe(true);
  });

  test.each([
    ["Er sieht der Mann", "Er sieht den Mann"],
    ["Er sieht den mann", "Er sieht den Mann"],
    ["ihr Haus", "Ihr Haus"],
    ["sie kaufen das Auto", "Sie kaufen das Auto"],
  ])("does not accept %j for %j", (attempt, reference) => {
    expect(isReferenceAnswer({ attempt, reference })).toBe(false);
  });
});

describe("getVerdict", () => {
  test("is correct with no errors", () => {
    expect(getVerdict({ errors: [] })).toBe("correct");
  });

  test("is a minor slip with only minor errors", () => {
    expect(getVerdict({ errors: [error({ severity: "minor" })] })).toBe(
      "minor-slip",
    );
  });

  test("is incorrect with one major error", () => {
    expect(
      getVerdict({ errors: [error({ severity: "minor" }), error()] }),
    ).toBe("incorrect");
  });
});

describe("splitAttempt", () => {
  test("splits at the quotes, in the order of the text", () => {
    expect(
      splitAttempt({
        attempt: "Er sieht der mann",
        errors: [error({ quote: "mann", severity: "minor" }), error()],
      }),
    ).toEqual([
      { text: "Er sieht ", severity: null },
      { text: "der", severity: "major" },
      { text: " ", severity: null },
      { text: "mann", severity: "minor" },
    ]);
  });

  test("prefers a whole word", () => {
    expect(
      splitAttempt({ attempt: "Wieder der Weg", errors: [error()] }),
    ).toEqual([
      { text: "Wieder ", severity: null },
      { text: "der", severity: "major" },
      { text: " Weg", severity: null },
    ]);
  });

  test("highlights a repeated quote at each place", () => {
    const segments = splitAttempt({
      attempt: "der der",
      errors: [error(), error()],
    });
    expect(segments.map(({ severity }) => severity)).toEqual([
      "major",
      null,
      "major",
    ]);
  });

  test("skips empty, unknown and overlapping quotes", () => {
    expect(
      splitAttempt({
        attempt: "Er geht",
        errors: ["", "dem", "Er geht", "geht"].map((quote) => error({ quote })),
      }),
    ).toEqual([{ text: "Er geht", severity: "major" }]);
  });
});

describe("describeProblem", () => {
  test("adds the disambiguators", () => {
    const problem = new SubjectVerbWechselProblem({
      pronoun: findPronoun("you"),
      verb: findIntransitiveVerb("jump"),
      preposition: findWechselPreposition("behind"),
      artikel: findArtikel("their"),
      noun: findNoun("car"),
      preferPlural: false,
    });
    expect(describeProblem(problem.problemParts)).toBe(
      "you (informal, singular) jump behind their (plural) car",
    );
  });

  test("keeps the alternatives", () => {
    const problem = new NominalProblem({
      artikel: findArtikel("a / an"),
      noun: findNoun("week"),
      preferPlural: false,
    });
    expect(describeProblem(problem.problemParts)).toBe("A / an week");
  });
});

describe("markingCases", () => {
  test("have unique ids", () => {
    const ids = markingCases.map(({ id }) => id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  test.each(markingCases)("$id needs the model", (markingCase) => {
    expect(isReferenceAnswer(markingCase)).toBe(false);
  });
});

describe("compareMarking", () => {
  const markingCase = {
    id: "test",
    english: "he sees the man",
    reference: "Er sieht den Mann",
    attempt: "Er sieht der Mann",
    verdict: "incorrect" as const,
    corrected: ["Er sieht den Mann"],
    categories: [["case" as const, "gender" as const]],
  };

  test("finds no difference in the expected marking", () => {
    expect(
      compareMarking({
        markingCase,
        marking: {
          errors: [error()],
          correctedAnswer: "Er sieht den Mann.",
          note: "",
        },
      }),
    ).toEqual([]);
  });

  test("reports each difference", () => {
    expect(
      compareMarking({
        markingCase,
        marking: {
          errors: [
            error({ quote: "dem", category: "spelling", severity: "minor" }),
          ],
          correctedAnswer: "Er sieht der Mann",
          note: "",
        },
      }),
    ).toHaveLength(4);
  });
});
