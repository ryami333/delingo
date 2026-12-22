# Delingo

German language learning app — gamified drills for mastering articles (der/die/das) and grammatical cases.

The app is becoming an LLM-powered tutor. Read [`PLAN.md`](PLAN.md) before starting a task, and update it when a decision changes.

## Tech Stack

- **Framework**: TanStack Start (React 19 + TanStack Router + Nitro + Vite)
- **UI**: Mantine 9 (dark mode forced), Tabler Icons
- **Auth**: better-auth, with Pocket ID (OIDC) as the only provider
- **Database**: Postgres 17, accessed with `pg`
- **Validation**: Zod 4
- **Language**: TypeScript 6 (strict mode, `noUncheckedIndexedAccess`)
- **Package Manager**: Yarn 4
- **Node**: 24+

## Commands

```bash
yarn dev              # Dev server on 127.0.0.1:3002
yarn build            # Production build
yarn start            # Run production build
yarn db:start         # Start the local Postgres and apply the migrations
yarn db:stop          # Stop the local Postgres
yarn db:reset         # Delete the local data and start again (ask first)
yarn db:migrate       # Apply the missing migrations to DATABASE_URL
yarn db:psql          # psql in the local database
yarn release          # Bump and tag a version; the tag publishes the image
yarn test             # Vitest
yarn evaluate:marking # Run the marking cases against the model (costs money)
yarn lint             # Run all linting (typecheck + eslint + prettier)
yarn lint:typecheck   # TypeScript type checking
yarn lint:eslint      # ESLint
yarn lint:formatting  # Prettier check
yarn storybook        # Storybook on localhost:6006
```

## Project Structure

```
src/
  routes/
    __root.tsx          # Root layout (MantineProvider, Notifications)
    (frontend)/         # The learning app; its route.tsx requires a signed-in user
    login.tsx           # The only page without a signed-in user
  env.ts                # Validated server environment
  server/               # Server-only code (auth, session, LLM requests)
  serverFunctions/      # TanStack Start server functions
  scripts/              # migrateDatabase.ts, evaluateMarking.ts
  components/           # React components
  helpers/
    marking/            # LLM marking: prompt, schema, verdict and test cases
    problems/           # Problem generation (AbstractProblem, NominalProblem, SubjectVerbObjectProblem)
    *.json              # Data files (nouns, artikels, pronouns, verbs)
    *Schema.ts          # Zod schemas for data files
db/migrations/          # Hand-written SQL migrations, <NNNN>_<name>.sql
deploy/                 # Dockerfile and Compose stack for the homelab
vite.config.ts          # Vite + Nitro + TanStack Start + React plugins
```

## Code Conventions

- **Access**: The `(frontend)` guard only protects pages. Every server function that reads data or calls an LLM must check the session itself with `getSessionUser`.
- **Marking**: Run `yarn evaluate:marking` after each change of the marking prompt, schema or model. Add a case to `markingCases.ts` for each wrong marking that you find.
- **Secrets**: Read env variables only through `src/env.ts`. List each secret in `src/helpers/env/readSecretFiles.ts`, so it can come from `<NAME>_FILE`.
- **Node-run files**: Node runs `src/scripts` directly in production. These files and their imports need explicit `.ts` extensions and relative paths.
- **Routing**: File-based routing via TanStack Router. Route groups use parentheses: `(frontend)`. SSR is disabled (`ssr: false` on the root route).
- **Imports**: Prettier auto-sorts imports — non-CSS imports first, then CSS imports.
- **CSS**: CSS Modules for component styles (`.module.css`). PostCSS with CSS nesting enabled. Prettier sorts CSS declarations.
- **Data schemas**: JSON data files in `src/helpers/` have matching Zod schemas (`nounSchema.ts`, `artikelSchema.ts`, etc.).
- **Artikel data design**: The English translation is the "pivot" — if a German word covers multiple distinct English meanings (e.g. `sein` → "his" / "its", `ihr` → "her" / "their"), they are stored as separate rows with distinct `english` values rather than combined into one entry. The `disambiguators` field (`"singular" | "plural" | "formal" | "informal"`) is used only where the English word itself is ambiguous across multiple German words (e.g. "your" → `dein`, `euer`, `Ihr`).
- **Disambiguator order**: Within a `disambiguators` array, list formality (`formal` / `informal`) before plurality (`singular` / `plural`) — e.g. `["informal", "plural"]`, never `["plural", "informal"]`. This order is the canonical authoring order in the JSON data files; the array is rendered verbatim (no sorting at runtime), so the hints (e.g. "(informal, plural)") read consistently.
- **Problem system**: Abstract base class `AbstractProblem` with concrete implementations (e.g., `NominalProblem`, `SubjectVerbObjectProblem`). Each problem generates a `uuid`, `problemParts` (a tuple of `[englishWord, sourceObject]` pairs), and `solution` (the German answer string). The `ProblemPart<T>` type is exported from `AbstractProblem`.
- **German capitalization in solutions**: German nouns are always capitalized in the data files. In full sentences (e.g., `SubjectVerbObjectProblem`), the first word is also capitalized (sentence case). In noun phrases (e.g., `NominalProblem`), the article stays lowercase — only the noun is capitalized.

## Formatting

All changed files should be formatted with `yarn prettier --write`.
