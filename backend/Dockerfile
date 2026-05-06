# ============================================================
#  TechRetail — Backend Dockerfile
#  Node.js 18 Alpine — Express API
# ============================================================

FROM node:18-alpine

# Instalar wget para health check
RUN apk add --no-cache wget

WORKDIR /app

# Copiar package.json primero (cache de Docker)
COPY package.json .
RUN npm install --production

# Copiar código fuente
COPY server.js .

# Usuario no-root
RUN addgroup -S appgroup && adduser -S appuser -G appgroup
USER appuser

EXPOSE 3000

HEALTHCHECK --interval=20s --timeout=5s --start-period=30s --retries=3 \
  CMD wget --quiet --tries=1 --spider http://localhost:3000/health || exit 1

CMD ["node", "server.js"]
