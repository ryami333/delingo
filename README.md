# Delingo

A German language learning app — gamified drills for mastering articles (der/die/das) and grammatical cases.

![Delingo screenshot](src/assets/images/screenshot.png)

## Getting Started

### Requirements

- [Node.js](https://nodejs.org/) 24+ (we recommend installing via a version manager like [fnm](https://github.com/Schniz/fnm))
- [Yarn](https://yarnpkg.com/) 4
- [Docker](https://www.docker.com/), for the local database

### Installing Dependencies

```bash
yarn install
```

### Configuring Environment Variables

Copy the example env file and fill in the values:

```bash
cp .env.example .env
```

Sign-in needs an OIDC client in Pocket ID, with the callback URL `http://127.0.0.1:3002/api/auth/callback/pocket-id`. See `src/env.ts` for how each variable is validated.

### Local Development

Start the database and a dev server at [http://127.0.0.1:3002](http://127.0.0.1:3002):

```bash
yarn db:start
yarn dev
```

Or develop components in isolation with Storybook at [http://localhost:6006](http://localhost:6006):

```bash
yarn storybook
```

### Building for Production

```bash
yarn build
yarn start
```

See [deploy/README.md](deploy/README.md) for the deployment and [PLAN.md](PLAN.md) for the direction of the project.

### Linting & Testing

```bash
yarn test             # Vitest
yarn lint             # Typecheck + ESLint + Prettier
yarn lint:typecheck   # TypeScript only
yarn lint:eslint      # ESLint only
yarn lint:formatting  # Prettier check only
```

The LLM marking has its own test cases, which call the model through OpenRouter. They need only `OPENROUTER_API_KEY` in `.env`:

```bash
yarn evaluate:marking                          # All cases, once
yarn evaluate:marking --runs 3 --effort low    # Compare settings
yarn evaluate:marking --provider any            # Let OpenRouter pick the provider
yarn evaluate:marking --only two-way           # Only the cases with this text in the id
```
