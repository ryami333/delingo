import { MarkingResult } from "./MarkingResult";
import type { Meta, StoryObj } from "@storybook/tanstack-react";

const meta = {
  title: "Components/MarkingResult",
  component: MarkingResult,
} satisfies Meta<typeof MarkingResult>;

export default meta;

export const Correct = {
  args: {
    attempt: "Er sieht den Mann",
    marking: { errors: [], correctedAnswer: "Er sieht den Mann", note: "" },
  },
} satisfies StoryObj<typeof meta>;

export const CorrectWithNote = {
  args: {
    attempt: "Er geht ins Haus",
    marking: {
      errors: [],
      correctedAnswer: "Er geht ins Haus",
      note: "“ins” is the contraction of “in das”.",
    },
  },
} satisfies StoryObj<typeof meta>;

export const MinorSlip = {
  args: {
    attempt: "Ich kaufe das buch",
    marking: {
      errors: [
        {
          quote: "buch",
          fix: "Buch",
          category: "capitalization",
          severity: "minor",
          reason: "German nouns always start with a capital.",
        },
      ],
      correctedAnswer: "Ich kaufe das Buch",
      note: "",
    },
  },
} satisfies StoryObj<typeof meta>;

export const Incorrect = {
  args: {
    attempt: "Wir schlafen in ihren haus",
    marking: {
      errors: [
        {
          quote: "ihren",
          fix: "ihrem",
          category: "case",
          severity: "major",
          reason:
            "“schlafen” gives a location, so “in” takes the dative. “Haus” is neuter, so the ending is -em.",
        },
        {
          quote: "haus",
          fix: "Haus",
          category: "capitalization",
          severity: "minor",
          reason: "German nouns always start with a capital.",
        },
      ],
      correctedAnswer: "Wir schlafen in ihrem Haus",
      note: "",
    },
  },
} satisfies StoryObj<typeof meta>;

export const MissingWord = {
  args: {
    attempt: "Ich kaufe Auto",
    marking: {
      errors: [
        {
          quote: "",
          fix: "das",
          category: "missing-word",
          severity: "major",
          reason: "“the car” needs its article. “Auto” is neuter.",
        },
      ],
      correctedAnswer: "Ich kaufe das Auto",
      note: "",
    },
  },
} satisfies StoryObj<typeof meta>;
