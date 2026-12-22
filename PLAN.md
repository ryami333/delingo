# Delingo as an LLM-powered tutor

Delingo generates German translation problems, marks the answers with useful feedback, and answers follow-up questions. An LLM does the language work, through OpenRouter.

The app has one user. It runs on the homelab behind Pocket ID.

## Principles

1. **Code makes every random choice.** LLMs are poor at randomness, so code draws the vocabulary and the grammar. The model only composes the sentence.
2. **Marking must be trustworthy.** Wrong marking teaches bad German. Test prompts and models against fixed cases before relying on them.
3. **No fallback.** If OpenRouter is down, the app shows an error and a retry button.
4. **Nothing is public.** Every page and server function needs a signed-in user, except the sign-in itself.

## Learning loop

### Generate

Code draws a full spec from the corpus:

```
archetype:  subject + verb + Wechselpräposition + noun
tense:      Perfekt
word order: time phrase first
vocab:      ihr (you, informal plural) · springen · hinter · kein · Auto (plural)
```

The model returns the English prompt, a German reference answer and word hints. It must use every item, add no other content words, and accept absurd meanings.

- Code also draws the person, number, article and tense.
- Vocabulary comes from shuffled decks, so each word appears once before any repeats.
- Code checks that the required vocabulary was used. If not, it retries once, then draws a new spec.
- Weak spots change the odds of a grammar target. Vocabulary stays random.
- The next problem loads in the background.

The first archetypes cover the four existing problem classes, plus Präteritum, Perfekt, Futur, modal verbs, inversion and subordinate clauses. The corpus needs to grow. New entries need only what the model cannot be trusted to know: gender and plural for nouns, case and auxiliary for verbs.

### Mark

An exact match with the reference answer passes with no LLM call. Otherwise the model returns:

- a list of errors, each with the quoted text, fix, category, severity and reason
- a corrected version that stays close to the user's wording
- for a correct answer, a note on how it differs from the reference

Code derives the verdict (correct, minor slip or incorrect) from the severities, so the verdict and the errors cannot contradict each other.

The reference answer is not the only right one. Synonyms, contractions, other word orders and other valid readings of the English are correct.

`yarn evaluate:marking` runs the cases in `src/helpers/marking/markingCases.ts` against the model. Run it after each change of the prompt or the model.

"I think this is wrong" sends the answer and the objection to a stronger model. The result corrects the stats and becomes a test case.

### Ask

A streamed chat under the feedback, with the problem and the marking as context.

## Architecture

- **App:** TanStack Start with Nitro, rendered in the browser (`ssr: false`), with server functions for all data.
- **LLM:** Claude Haiku 5.5 through OpenRouter's Anthropic-compatible API, with `@anthropic-ai/sdk`. Model IDs come from env variables. Marking is pinned to the `google-vertex/europe` endpoint, which is the fastest from Berlin.
- **Auth:** better-auth, with Pocket ID as the only provider. The Pocket ID client allows one user group, which decides who has access.
- **Database:** Postgres, accessed with `pg`. There is no PostgREST, because one user does not need its access layer.
- **Migrations:** hand-written SQL files in `db/migrations`. The container applies the missing ones before the server starts.
- **Secrets:** each secret can come from `<NAME>_FILE`, for Docker secrets.
- **Deployment:** one image on GHCR and a Docker Compose stack. See `deploy/README.md`.

`~/sites/ledger` is the reference for auth, migrations and deployment.

## Phases

Each phase is one PR in a stack.

1. **Foundation:** env and secrets, Postgres, Pocket ID, Docker deployment. Remove GitHub Pages.
2. **Marking:** LLM marking of the existing problems, plus about 50 test cases with reviewed verdicts.
3. **Generation:** specs, archetypes, tenses, word order and a larger corpus. Remove the old problem classes.
4. **Chat and disputes.**
5. **Progress:** history, weak spots and weighted targets.
6. **Decision model trial:** compare OpenRouter's decision models with Haiku for checking generated problems and for fast marking. Adopt one only if it is faster with no loss of accuracy.
