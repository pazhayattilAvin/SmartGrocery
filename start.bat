@echo off
echo ═══════════════════════════════════════════════
echo   AI Smart Grocery System — Quick Start
echo ═══════════════════════════════════════════════
echo.

echo [1/3] Installing backend dependencies...
cd /d "%~dp0backend"
pip install -r requirements.txt
echo.

echo [2/3] Seeding database...
python seed_data.py
echo.

echo [3/3] Starting backend server...
start "SmartGrocery Backend" cmd /k "uvicorn main:app --reload --host 0.0.0.0 --port 8000"

echo.
echo [4/4] Starting frontend...
cd /d "%~dp0frontend"
start "SmartGrocery Frontend" cmd /k "npm run dev"

echo.
echo ═══════════════════════════════════════════════
echo   ✅ App running!
echo   Frontend : http://localhost:5173
echo   API Docs : http://localhost:8000/api/docs
echo   Demo     : demo@smartgrocery.com / password123
echo ═══════════════════════════════════════════════
pause
