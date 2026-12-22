const normalize = (text: string) =>
  text
    .normalize("NFC")
    .trim()
    .replace(/\s+/g, " ")
    .replace(/\s*[.!?]$/, "");

const lowercaseFirst = (text: string) =>
  text.charAt(0).toLowerCase() + text.slice(1);

/**
 * Returns whether the attempt is the reference answer, so that it needs no
 * marking by the model. It ignores spacing, the final punctuation and the
 * capital letter at the start.
 *
 * "Sie" and "Ihr" are the exception: the capital can carry meaning there
 * (your, formal → "Ihr Haus"), so the model marks a missing one.
 */
export const isReferenceAnswer = ({
  attempt,
  reference,
}: {
  attempt: string;
  reference: string;
}): boolean => {
  const given = normalize(attempt);
  const expected = normalize(reference);
  if (given === expected) return true;
  if (/^(Sie|Ihr)/.test(expected)) return false;
  return lowercaseFirst(given) === lowercaseFirst(expected);
};
