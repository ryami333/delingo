import type { MarkingError } from "./markingSchema.ts";

export type AttemptSegment = {
  text: string;
  severity: MarkingError["severity"] | null;
};

/**
 * Splits the attempt into segments, so that the UI can highlight the quoted
 * errors. It skips a quote that is not in the attempt or that overlaps an
 * earlier one. It prefers whole words: "die" does not match in "dienen".
 */
export const splitAttempt = ({
  attempt,
  errors,
}: {
  attempt: string;
  errors: Pick<MarkingError, "quote" | "severity">[];
}): AttemptSegment[] => {
  const ranges: {
    start: number;
    end: number;
    severity: MarkingError["severity"];
  }[] = [];

  for (const { quote, severity } of errors) {
    if (!quote) continue;
    const starts: number[] = [];
    let index = attempt.indexOf(quote);
    while (index !== -1) {
      starts.push(index);
      index = attempt.indexOf(quote, index + 1);
    }
    const free = starts.filter((start) =>
      ranges.every(
        (range) => start >= range.end || start + quote.length <= range.start,
      ),
    );
    const isWholeWord = (start: number) =>
      !/\p{L}/u.test(attempt.charAt(start - 1)) &&
      !/\p{L}/u.test(attempt.charAt(start + quote.length));
    const start = free.find(isWholeWord) ?? free[0];
    if (start === undefined) continue;
    ranges.push({ start, end: start + quote.length, severity });
  }

  const segments: AttemptSegment[] = [];
  let position = 0;
  for (const { start, end, severity } of ranges.toSorted(
    (a, b) => a.start - b.start,
  )) {
    if (start > position) {
      segments.push({ text: attempt.slice(position, start), severity: null });
    }
    segments.push({ text: attempt.slice(start, end), severity });
    position = end;
  }
  if (position < attempt.length) {
    segments.push({ text: attempt.slice(position), severity: null });
  }
  return segments;
};
