# One container: Next.js storefront on $PORT (public) + FastAPI backend on 127.0.0.1:8001 (private).
# The browser calls same-origin /api/*, which Next.js proxies to the backend.
FROM node:22-bookworm-slim

RUN apt-get update && apt-get install -y --no-install-recommends python3 python3-venv \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# --- backend ---
COPY backend/requirements.txt backend/requirements.txt
RUN python3 -m venv /app/backend/.venv \
    && /app/backend/.venv/bin/pip install --no-cache-dir -r backend/requirements.txt
COPY backend/ backend/

# --- frontend ---
COPY frontend/package.json frontend/package-lock.json frontend/
RUN cd frontend && npm ci --no-audit --no-fund
COPY frontend/ frontend/
ARG RENDER_EXTERNAL_URL=http://localhost:3001
ENV NEXT_PUBLIC_API_URL=/api \
    INTERNAL_API_URL=http://127.0.0.1:8001/api \
    NEXT_PUBLIC_SITE_URL=${RENDER_EXTERNAL_URL} \
    NEXT_TELEMETRY_DISABLED=1
RUN cd frontend && npm run build

COPY start.sh /app/start.sh
RUN chmod +x /app/start.sh
ENV NODE_ENV=production PORT=10000
EXPOSE 10000
CMD ["/app/start.sh"]
