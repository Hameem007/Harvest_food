#!/bin/sh
set -e
cd /app/backend
.venv/bin/python -m app.bootstrap
.venv/bin/python -m uvicorn app.main:app --host 127.0.0.1 --port 8001 &
cd /app/frontend
exec npx next start -H 0.0.0.0 -p "${PORT:-10000}"
