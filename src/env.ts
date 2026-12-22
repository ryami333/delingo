import { readSecretFiles } from "./helpers/env/readSecretFiles.ts";
import {
  defaultMarkingModel,
  defaultMarkingProvider,
} from "./helpers/marking/markingDefaults.ts";
import { createEnv } from "@t3-oss/env-core";
import { readFileSync } from "node:fs";
import { z } from "zod";

// Docker secrets: copy each <NAME>_FILE into <NAME> before the validation.
// pg reads PGPASSWORD from process.env, so write it there.
Object.assign(
  process.env,
  readSecretFiles({
    env: process.env,
    readFile: (path) => readFileSync(path, "utf8"),
  }),
);

/** The server's environment. Import it only in server code. */
export const env = createEnv({
  server: {
    /** The public URL of the app. */
    APP_URL: z.url().default("http://127.0.0.1:3002"),
    DATABASE_URL: z.url(),
    /** Signs the session cookies. */
    BETTER_AUTH_SECRET: z.string().min(32),
    POCKET_ID_ISSUER: z.url(),
    POCKET_ID_CLIENT_ID: z.string().min(1),
    POCKET_ID_CLIENT_SECRET: z.string().min(1),
    OPENROUTER_API_KEY: z.string().min(1),
    /** The OpenRouter model that marks the answers. */
    MARKING_MODEL: z.string().min(1).default(defaultMarkingModel),
    /** The only OpenRouter provider for that model, or "any". */
    MARKING_PROVIDER: z.string().min(1).default(defaultMarkingProvider),
  },
  runtimeEnv: process.env,
  emptyStringAsUndefined: true,
});
