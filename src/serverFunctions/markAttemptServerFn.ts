import { env } from "../env.ts";
import { createOpenRouterClient } from "../server/createOpenRouterClient.ts";
import { getSessionUser } from "../server/getSessionUser.ts";
import { requestMarking } from "../server/requestMarking.ts";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const inputSchema = z.object({
  english: z.string().min(1).max(500),
  reference: z.string().min(1).max(500),
  attempt: z.string().trim().min(1).max(500),
});

/** Marks an attempt with the LLM. Needs a signed-in user. */
export const markAttemptServerFn = createServerFn({ method: "POST" })
  .validator(inputSchema)
  .handler(async ({ data }) => {
    if (!(await getSessionUser())) {
      throw new Error("Sign in to mark an answer.");
    }
    try {
      const { marking } = await requestMarking({
        client: createOpenRouterClient(env.OPENROUTER_API_KEY),
        model: env.MARKING_MODEL,
        provider: env.MARKING_PROVIDER,
        input: data,
      });
      return marking;
    } catch (error) {
      // The details stay in the server log.
      console.error("The marking failed.", error);
      throw new Error("The marking failed.");
    }
  });
