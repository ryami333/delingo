// Runs the marking cases against the model and reports the differences.
// Usage: yarn evaluate:marking [--model <id>] [--provider <slug>|any] [--effort low|medium|high]
//        [--runs <n>] [--only <text in the case id>]
import { readSecretFiles } from "../helpers/env/readSecretFiles.ts";
import { compareMarking } from "../helpers/marking/compareMarking.ts";
import { markingCases } from "../helpers/marking/markingCases.ts";
import {
  defaultMarkingEffort,
  defaultMarkingModel,
  defaultMarkingProvider,
} from "../helpers/marking/markingDefaults.ts";
import { createOpenRouterClient } from "../server/createOpenRouterClient.ts";
import { requestMarking } from "../server/requestMarking.ts";
import { readFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { z } from "zod";

const concurrency = 10;

// Not src/env.ts: that also needs the database and Pocket ID.
const env = z
  .object({
    OPENROUTER_API_KEY: z.string().min(1, "Set OPENROUTER_API_KEY in .env."),
    MARKING_MODEL: z.string().optional(),
    MARKING_PROVIDER: z.string().optional(),
  })
  .parse({
    OPENROUTER_API_KEY: "",
    ...process.env,
    ...readSecretFiles({
      env: process.env,
      readFile: (path) => readFileSync(path, "utf8"),
    }),
  });

const { values } = parseArgs({
  options: {
    model: { type: "string" },
    provider: { type: "string" },
    effort: { type: "string", default: defaultMarkingEffort },
    runs: { type: "string", default: "1" },
    only: { type: "string", default: "" },
  },
});
const model = values.model ?? (env.MARKING_MODEL || defaultMarkingModel);
const provider =
  values.provider ?? (env.MARKING_PROVIDER || defaultMarkingProvider);
const effort = z.enum(["low", "medium", "high"]).parse(values.effort);
const runs = z.coerce.number().int().min(1).parse(values.runs);

const client = createOpenRouterClient(env.OPENROUTER_API_KEY);
const jobs = markingCases
  .filter(({ id }) => id.includes(values.only))
  .flatMap((markingCase) =>
    Array.from({ length: runs }, () => ({ markingCase })),
  );
if (jobs.length === 0) {
  throw new Error(`No case has "${values.only}" in its id.`);
}

console.log(
  `${model} on ${provider}, effort ${effort}: ${jobs.length} markings`,
);

const durations: number[] = [];
let wrong = 0;
let unanswered = 0;
let inputTokens = 0;
let cachedTokens = 0;
let outputTokens = 0;

const queue = jobs.values();
await Promise.all(
  Array.from({ length: concurrency }, async () => {
    for (const { markingCase } of queue) {
      const { id, english, reference, attempt } = markingCase;
      const startedAt = performance.now();
      let problems: string[];
      try {
        const { marking, usage } = await requestMarking({
          client,
          model,
          provider,
          effort,
          input: { english, reference, attempt },
        });
        durations.push(performance.now() - startedAt);
        // input_tokens leaves out the tokens that the cache read or wrote.
        cachedTokens += usage.cache_read_input_tokens ?? 0;
        inputTokens +=
          usage.input_tokens +
          (usage.cache_creation_input_tokens ?? 0) +
          (usage.cache_read_input_tokens ?? 0);
        outputTokens += usage.output_tokens;
        problems = compareMarking({ markingCase, marking });
        if (problems.length > 0) {
          problems.push(`marking: ${JSON.stringify(marking)}`);
        }
      } catch (error) {
        unanswered += 1;
        console.log(`\n! ${id}: the request failed: ${String(error)}`);
        continue;
      }
      if (problems.length > 0) {
        wrong += 1;
        console.log(`\n✗ ${id}: "${english}" → "${attempt}"`);
        for (const problem of problems) console.log(`    ${problem}`);
      }
    }
  }),
);

const sorted = durations.toSorted((a, b) => a - b);
const percentile = (share: number) => {
  const value = sorted[Math.ceil(sorted.length * share) - 1];
  return value === undefined ? "–" : `${(value / 1000).toFixed(1)} s`;
};
const answered = jobs.length - unanswered;
console.log(`\n${answered - wrong}/${answered} as expected`);
if (unanswered > 0) console.log(`${unanswered} requests failed`);
console.log(`time: median ${percentile(0.5)}, 95% within ${percentile(0.95)}`);
console.log(
  `tokens: ${inputTokens} in (${cachedTokens} from the cache), ${outputTokens} out`,
);
process.exitCode = wrong + unanswered > 0 ? 1 : 0;
