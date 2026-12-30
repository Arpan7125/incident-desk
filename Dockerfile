# The public demo: the app and a throwaway MongoDB in one container.
# Every restart begins with an empty database, so nothing here is kept.
FROM node:24-bookworm-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
COPY server/package.json server/
COPY client/package.json client/
RUN npm ci
COPY client client
RUN VITE_DEMO=true npm run build
RUN npm prune --omit=dev --workspace server --include-workspace-root

FROM mongo:7
COPY --from=build /usr/local/bin/node /usr/local/bin/node
WORKDIR /app
COPY --from=build /app/package.json ./
COPY --from=build /app/node_modules node_modules
COPY --from=build /app/client/dist client/dist
COPY server server
COPY demo-start.sh ./
RUN mkdir -p /tmp/db && chown mongodb:mongodb /tmp/db
USER mongodb
ENV NODE_ENV=production DEMO_MODE=true PORT=10000
EXPOSE 10000
ENTRYPOINT ["bash", "demo-start.sh"]
