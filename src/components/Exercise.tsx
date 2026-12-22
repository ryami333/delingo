import type { createRandomProblemState } from "../helpers/createRandomProblemState";
import { describeProblem } from "../helpers/marking/describeProblem";
import { getVerdict } from "../helpers/marking/getVerdict";
import { isReferenceAnswer } from "../helpers/marking/isReferenceAnswer";
import type { Marking } from "../helpers/marking/markingSchema";
import { markAttemptServerFn } from "../serverFunctions/markAttemptServerFn";
import { MarkingResult } from "./MarkingResult";
import { PartsPopovers } from "./PartsPopovers";
import { Alert, Button, Group, Modal, Stack, TextInput } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { useState } from "react";

type MarkingState =
  | { status: "idle" }
  | { status: "pending" }
  | { status: "failed"; attempt: string }
  | { status: "marked"; attempt: string; marking: Marking };

/**
 * One problem: the English text, the answer and its marking. Give it the uuid
 * of the problem as its key, so that each problem starts empty.
 */
export function Exercise({
  problem,
  showHints,
  onNext,
}: {
  problem: ReturnType<typeof createRandomProblemState>;
  showHints: boolean;
  onNext: () => void;
}) {
  const [state, setState] = useState<MarkingState>({ status: "idle" });
  const [solutionOpened, { open: openSolution, close: closeSolution }] =
    useDisclosure(false);

  const isPending = state.status === "pending";
  const isCorrect =
    state.status === "marked" && getVerdict(state.marking) === "correct";

  const mark = async (attempt: string) => {
    const reference = problem.solution;
    if (isReferenceAnswer({ attempt, reference })) {
      const marking = { errors: [], correctedAnswer: attempt, note: "" };
      setState({ status: "marked", attempt, marking });
      return;
    }

    setState({ status: "pending" });
    try {
      const marking = await markAttemptServerFn({
        data: {
          english: describeProblem(problem.problemParts),
          reference,
          attempt,
        },
      });
      setState({ status: "marked", attempt, marking });
    } catch (error) {
      console.error(error);
      setState({ status: "failed", attempt });
    }
  };

  const onSubmit: React.SubmitEventHandler<HTMLFormElement> = (event) => {
    event.preventDefault();
    const attempt = new FormData(event.currentTarget).get("attempt");
    if (isPending || typeof attempt !== "string" || !attempt.trim()) return;
    void mark(attempt.trim());
  };

  return (
    <Stack align="stretch" gap="xl">
      <PartsPopovers parts={problem.problemParts} showHints={showHints} />
      <form onSubmit={onSubmit}>
        <Group wrap="nowrap">
          <TextInput
            name="attempt"
            aria-label="Your German translation"
            autoFocus
            autoComplete="off"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            lang="de"
            maxLength={500}
            readOnly={isPending || isCorrect}
            placeholder="Type the German…"
            size="md"
            style={{ flex: 1 }}
          />
          {!isCorrect && (
            <Button type="submit" size="md" loading={isPending}>
              Submit
            </Button>
          )}
          <Button
            type="button"
            variant="default"
            size="md"
            onClick={openSolution}
          >
            Show Solution
          </Button>
        </Group>
      </form>
      <Modal
        opened={solutionOpened}
        onClose={closeSolution}
        withCloseButton={false}
        centered
      >
        {problem.solution}
      </Modal>
      {state.status === "failed" && (
        <Alert color="red" title="The marking failed">
          <Stack align="flex-start">
            Your answer was not marked.
            <Button color="red" onClick={() => void mark(state.attempt)}>
              Try again
            </Button>
          </Stack>
        </Alert>
      )}
      {state.status === "marked" && (
        <>
          <MarkingResult attempt={state.attempt} marking={state.marking} />
          <Group justify="flex-end">
            {/* The key mounts a new button, so that a correct answer gets the
                focus and Enter continues. */}
            <Button
              key={String(isCorrect)}
              size="md"
              variant={isCorrect ? "filled" : "default"}
              autoFocus={isCorrect}
              onClick={onNext}
            >
              Next
            </Button>
          </Group>
        </>
      )}
    </Stack>
  );
}
