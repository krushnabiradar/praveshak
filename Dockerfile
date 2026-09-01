# Stage 1: Build Frontend
FROM node:20-alpine AS builder

WORKDIR /app

# Copy package manifests
COPY package*.json ./
COPY server/package*.json ./server/

# Install all dependencies (including devDependencies for Vite)
RUN npm ci

# Copy source files
COPY . .

# Build React Vite frontend into /app/dist
RUN npm run build

# Stage 2: Production Server
FROM node:20-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=5000

# Copy package manifests for clean production install
COPY package*.json ./
COPY server/package*.json ./server/

# Install only production dependencies
RUN npm ci --omit=dev && npm --prefix server ci --omit=dev

# Copy built frontend assets
COPY --from=builder /app/dist ./dist

# Copy backend server files
COPY server ./server

# Ensure uploads directory exists
RUN mkdir -p server/uploads

# Expose default port
EXPOSE 5000

# Container Healthcheck
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:5000/api/health || exit 1

# Start backend server (serves both /api and /dist)
CMD ["node", "server/src/server.js"]
