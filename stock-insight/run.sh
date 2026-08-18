#!/bin/bash
cd "$(dirname "$0")"
echo "========================================"
echo "  FinSight"
echo "========================================"
if command -v fuser >/dev/null 2>&1; then
  fuser -k 8000/tcp 2>/dev/null || true
fi
pkill -f "uvicorn backend.main" 2>/dev/null || true
sleep 1
echo "Open in browser:  http://127.0.0.1:8000"
echo "Report health:    http://127.0.0.1:8000/api/report-ping"
echo "Do NOT use http://0.0.0.0:8000 in the browser"
echo "========================================"
exec python -m uvicorn backend.main:app --host 0.0.0.0 --port 8000 --reload
