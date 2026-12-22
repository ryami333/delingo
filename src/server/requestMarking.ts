import {
  type MarkingEffort,
  anyMarkingProvider,
  defaultMarkingEffort,
} from "../helpers/marking/markingDefaults.ts";
import {
  type MarkingInput,
  buildMarkingMessage,
  markingSystemPrompt,
} from "../helpers/marking/markingPrompt.ts";
import {
  type Marking,
  markingSchema,
} from "../helpers/marking/markingSchema.ts";
import type Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";

/** Marks one attempt with the model. It throws when there is no valid marking. */
export const requestMarking = async ({
  client,
  model,
  provider,
  effort = defaultMarkingEffort,
  input,
}: {
  client: Anthropic;
  model: string;
  provider: string;
  effort?: MarkingEffort;
  input: MarkingInput;
}): Promise<{ marking: Marking; usage: Anthropic.Usage }> => {
  const response = await client.messages.parse({
    model,
    // Includes the thinking tokens. A marking uses about 300. OpenRouter
    // reserves credit for the maximum, so a high one fails on a low balance.
    max_tokens: 4000,
    // The instructions are the same each time, so cache them. This saves cost,
    // not time.
    system: [
      {
        type: "text",
        text: markingSystemPrompt,
        cache_control: { type: "ephemeral" },
      },
    ],
    messages: [{ role: "user", content: buildMarkingMessage(input) }],
    output_config: { effort, format: zodOutputFormat(markingSchema) },
    // An OpenRouter field, which the SDK passes on. There is no fallback.
    ...(provider !== anyMarkingProvider && { provider: { only: [provider] } }),
  });

  if (response.stop_reason !== "end_turn" || !response.parsed_output) {
    throw new Error(
      `The model returned no marking (stop reason: ${response.stop_reason}).`,
    );
  }
  const { errors, ...rest } = response.parsed_output;
  return {
    marking: {
      ...rest,
      // The model sometimes adds a blank error. It must not change the verdict.
      errors: errors.filter(({ quote, fix }) => quote.trim() !== fix.trim()),
    },
    usage: response.usage,
  };
};
