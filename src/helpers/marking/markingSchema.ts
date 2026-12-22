import { z } from "zod";

export const markingErrorCategories = [
  "case",
  "gender",
  "noun-form",
  "verb-form",
  "word-choice",
  "missing-word",
  "extra-word",
  "word-order",
  "spelling",
  "capitalization",
] as const;

const markingErrorSchema = z.object({
  quote: z
    .string()
    .describe(
      "The wrong text, copied exactly from the learner's answer. Empty only for a missing word.",
    ),
  fix: z
    .string()
    .describe(
      "The text that replaces the quote. Empty only for an extra word.",
    ),
  category: z.enum(markingErrorCategories),
  severity: z.enum(["minor", "major"]),
  reason: z
    .string()
    .describe("One or two short sentences in English that explain the rule."),
});

/** The marking that the model returns. */
export const markingSchema = z.object({
  errors: z.array(markingErrorSchema),
  correctedAnswer: z
    .string()
    .describe(
      "The learner's answer with only the errors fixed. The same as the answer when there are no errors.",
    ),
  note: z
    .string()
    .describe(
      "For an answer with no errors: one short sentence on how it differs from the reference answer. Otherwise empty.",
    ),
});

export type MarkingError = z.infer<typeof markingErrorSchema>;
export type Marking = z.infer<typeof markingSchema>;
