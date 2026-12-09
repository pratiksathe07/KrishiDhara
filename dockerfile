# ==============================================================================
# KrishiDhara - Multi-Stage Production Dockerfile
# Stage 1: Build React + Vite frontend
# Stage 2: Run Express API (port 5000) + Nginx frontend/reverse-proxy (port 5173)
# ==============================================================================

# ─── Stage 1: Build Client ────────────────────────────────────────────────────
FROM node:22-alpine AS client-builder

WORKDIR /app/client

# Install frontend dependencies first (better layer caching)
COPY client/package.json client/package-lock.json ./
RUN npm ci

# Copy frontend source files and build production bundle into /app/client/dist
COPY client/index.html client/vite.config.js client/tailwind.config.js client/postcss.config.js ./
COPY client/public ./public
COPY client/src ./src
RUN npm run build


# ─── Stage 2: Production Server + Nginx ───────────────────────────────────────
FROM node:22-alpine AS production

# Install Nginx to serve React SPA and proxy /api & /uploads to Express
RUN apk add --no-cache nginx && mkdir -p /run/nginx

WORKDIR /app/server

# Install production-only backend dependencies
COPY server/package.json server/package-lock.json ./
RUN npm ci --omit=dev

# Copy backend source files explicitly (avoids copying local .env or node_modules)
COPY server/app.js server/server.js server/createAdmin.js ./
COPY server/config ./config
COPY server/constants ./constants
COPY server/controllers ./controllers
COPY server/data ./data
COPY server/middleware ./middleware
COPY server/models ./models
COPY server/routes ./routes
COPY server/services ./services
COPY server/utils ./utils

# Ensure avatar uploads directory exists
RUN mkdir -p /app/server/uploads/avatars

# Copy built frontend static assets from Stage 1
COPY --from=client-builder /app/client/dist /usr/share/nginx/html

# Configure Nginx on port 5173 (matches default CLIENT_URL=http://localhost:5173)
RUN printf 'server {\n\
    listen 5173;\n\
    server_name _;\n\
    client_max_body_size 10M;\n\
\n\
    root /usr/share/nginx/html;\n\
    index index.html;\n\
\n\
    location /api/ {\n\
        proxy_pass http://127.0.0.1:5000;\n\
        proxy_http_version 1.1;\n\
        proxy_set_header Host $host;\n\
        proxy_set_header X-Real-IP $remote_addr;\n\
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;\n\
        proxy_set_header X-Forwarded-Proto $scheme;\n\
    }\n\
\n\
    location /uploads/ {\n\
        proxy_pass http://127.0.0.1:5000;\n\
        proxy_set_header Host $host;\n\
    }\n\
\n\
    location / {\n\
        try_files $uri $uri/ /index.html;\n\
    }\n\
}\n' > /etc/nginx/http.d/default.conf

ENV NODE_ENV=production
ENV PORT=5000

EXPOSE 5173 5000

# Start Nginx in background and run Express backend in foreground
CMD ["sh", "-c", "nginx && exec node server.js"]
