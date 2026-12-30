# syntax=docker/dockerfile:1

FROM node:24-trixie-slim AS base
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
# The volume mounted here inherits this owner.
RUN install -d -o node -g node /data

# Applies migrations, creates and restores backups. Never serves requests.
FROM base AS tools
# Prisma's migration engine needs OpenSSL.
RUN apt-get update \
  && apt-get install -y --no-install-recommends openssl \
  && rm -rf /var/lib/apt/lists/*
COPY package.json package-lock.json prisma.config.ts tsconfig.json ./
COPY prisma ./prisma
COPY src/core/config ./src/core/config
RUN --mount=type=cache,target=/root/.npm npm ci
COPY . .
USER node
CMD ["npm", "run", "db:deploy"]

FROM tools AS build
USER root
RUN BUILD_STANDALONE=1 npm run build

FROM base AS app
ENV NODE_ENV=production HOSTNAME=0.0.0.0 PORT=3000
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --start-interval=1s \
  CMD ["node", "-e", "fetch('http://localhost:3000/api/health').then(r => process.exit(r.ok ? 0 : 1), () => process.exit(1))"]
CMD ["node", "server.js"]
