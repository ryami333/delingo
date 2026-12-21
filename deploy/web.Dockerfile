# The image of the app. Build it from the repository root:
#   docker build --platform linux/amd64 -f deploy/web.Dockerfile .
#
# On each start, it applies the missing migrations before the server starts. A
# failed migration stops the start.

FROM node:24.24.0-alpine3.24@sha256:0a86784c21bbebb1d901d01fcfb06659da580c0d7e81a712d93e4fa2fb3a89f0 AS base
WORKDIR /app
RUN corepack enable
COPY package.json yarn.lock .yarnrc.yml ./

FROM base AS build
RUN yarn install --immutable
COPY . .
RUN yarn build

# A separate stage, so that the Yarn cache does not go into the image.
FROM base AS production-dependencies
RUN yarn workspaces focus --production

FROM base AS runtime
ENV NODE_ENV=production
COPY --from=production-dependencies /app/node_modules node_modules
# The migration script imports src/env.ts and modules of src/helpers.
COPY src/env.ts src/
COPY src/helpers src/helpers
COPY src/scripts src/scripts
COPY db/migrations db/migrations
COPY --from=build /app/.output .output
USER node
ENV HOST=0.0.0.0 PORT=3000
EXPOSE 3000
# With no Yarn process between Docker and Node, Node gets the signals directly.
CMD ["sh", "-c", "node src/scripts/migrateDatabase.ts && exec node .output/server/index.mjs"]
