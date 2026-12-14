FROM node:26-slim AS base
WORKDIR /api
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN npm install -g pnpm && pnpm --version

# Install dependencies
FROM base AS deps
RUN pnpm install --frozen-lockfile

# Compile TypeScript
FROM deps AS build
COPY tsconfig.json ./
COPY src ./src
RUN pnpm run build

# Test runner
FROM deps AS test
COPY tsconfig.json vitest.config.ts ./
COPY intl ./intl
COPY src ./src
CMD ["pnpm", "test"]

# API
FROM base AS api
ENV NODE_ENV=production
RUN pnpm install --frozen-lockfile --prod
COPY intl ./intl
COPY env/healthcheck.ts ./env/
COPY --from=build /api/dist ./dist
COPY src/migrations ./dist/migrations
USER node
CMD ["node", "dist/index.js"]

# Dev
FROM deps AS dev
COPY tsconfig.json drizzle.config.ts ./
COPY intl ./intl
COPY src ./src
CMD ["pnpm", "exec", "tsx", "watch", "--clear-screen=false", "src/index.ts"]