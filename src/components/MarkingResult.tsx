import { type Verdict, getVerdict } from "../helpers/marking/getVerdict";
import type { Marking, MarkingError } from "../helpers/marking/markingSchema";
import { splitAttempt } from "../helpers/marking/splitAttempt";
import { Badge, Group, List, Paper, Stack, Text } from "@mantine/core";
import { IconAlertTriangle, IconCheck, IconX } from "@tabler/icons-react";
import classes from "./MarkingResult.module.css";

const verdicts: Record<
  Verdict,
  { title: string; color: string; Icon: typeof IconCheck }
> = {
  correct: { title: "Correct", color: "green", Icon: IconCheck },
  "minor-slip": {
    title: "Almost, a minor slip",
    color: "yellow",
    Icon: IconAlertTriangle,
  },
  incorrect: { title: "Not quite", color: "red", Icon: IconX },
};

const categoryLabels: Record<MarkingError["category"], string> = {
  case: "Case",
  gender: "Gender",
  "noun-form": "Noun form",
  "verb-form": "Verb form",
  "word-choice": "Word choice",
  "missing-word": "Missing word",
  "extra-word": "Extra word",
  "word-order": "Word order",
  spelling: "Spelling",
  capitalization: "Capitalization",
};

const severityColors: Record<MarkingError["severity"], string> = {
  minor: "yellow",
  major: "red",
};

/** Shows the verdict on an attempt, its errors and the corrected answer. */
export function MarkingResult({
  attempt,
  marking,
}: {
  attempt: string;
  marking: Marking;
}) {
  const { errors, correctedAnswer, note } = marking;
  const { title, color, Icon } = verdicts[getVerdict(marking)];

  return (
    <Paper withBorder p="lg" role="status">
      <Stack gap="md">
        <Group gap="xs" c={color}>
          <Icon aria-hidden />
          <Text fw={700}>{title}</Text>
        </Group>
        <Text size="lg">
          {splitAttempt({ attempt, errors }).map(({ text, severity }, index) =>
            severity ? (
              <mark
                key={index}
                className={classes.error}
                data-severity={severity}
              >
                {text}
              </mark>
            ) : (
              <span key={index}>{text}</span>
            ),
          )}
        </Text>
        {errors.length > 0 && (
          <>
            <Text size="lg" fw={600}>
              {correctedAnswer}
            </Text>
            <List listStyleType="none" spacing="md">
              {errors.map(
                ({ quote, fix, category, severity, reason }, index) => (
                  <List.Item key={index}>
                    <Group gap="xs">
                      <Badge variant="light" color={severityColors[severity]}>
                        {categoryLabels[category]}
                      </Badge>
                      <Text component="span">
                        {quote && <s>{quote}</s>} {fix && <b>{fix}</b>}
                      </Text>
                    </Group>
                    <Text mt={4}>{reason}</Text>
                  </List.Item>
                ),
              )}
            </List>
          </>
        )}
        {note && <Text>{note}</Text>}
      </Stack>
    </Paper>
  );
}
