@echo off
echo ========================================
echo   FinSight - starting...
echo ========================================
cd /d "%~dp0"
python -m pip install -r requirements.txt -q
echo.
echo Open this URL in Chrome:
echo   http://127.0.0.1:8000
echo.
python -m uvicorn backend.main:app --host 0.0.0.0 --port 8000
pause
