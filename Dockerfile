# syntax=docker/dockerfile:1

FROM node:22-alpine AS builder
WORKDIR /app
# Версия pnpm из packageManager в package.json: сам package.json копируется
# позже, чтобы правка скриптов не сбрасывала кэш зависимостей.
ARG PNPM_VERSION=10.28.0
RUN corepack enable && corepack prepare pnpm@${PNPM_VERSION} --activate
# Пакеты скачиваются только по lock-файлу: слой пересобирается, лишь когда
# меняются сами зависимости.
COPY pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm fetch --frozen-lockfile
COPY . .
RUN pnpm install --offline --frozen-lockfile
# Кэш Next между сборками: пересобирается только изменённое.
RUN --mount=type=cache,target=/app/.next/cache pnpm build

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production PORT=3000 HOSTNAME=0.0.0.0
RUN addgroup --system --gid 1001 nodejs && adduser --system --uid 1001 nextjs
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
USER nextjs
EXPOSE 3000
CMD ["node", "server.js"]
