@echo off
REM Student Attendance System - Quick Start Script
REM This script installs dependencies and starts both servers

echo.
echo ============================================================
echo   🎓 Student Attendance System - Quick Start
echo ============================================================
echo.

echo Step 1: Installing Backend Dependencies...
cd backend
call npm install
if %errorlevel% neq 0 (
    echo ❌ Backend installation failed!
    exit /b 1
)
echo ✅ Backend dependencies installed!

echo.
echo Step 2: Installing Frontend Dependencies...
cd ..\frontend
call npm install
if %errorlevel% neq 0 (
    echo ❌ Frontend installation failed!
    exit /b 1
)
echo ✅ Frontend dependencies installed!

echo.
echo ============================================================
echo ✅ All dependencies installed successfully!
echo ============================================================
echo.
echo Next steps:
echo 1. Update backend\.env with your MongoDB password
echo 2. Run two separate terminals:
echo    - Terminal 1: cd backend && npm run dev
echo    - Terminal 2: cd frontend && npm run dev
echo.
echo Backend:   http://localhost:5000
echo Frontend:  http://localhost:3000
echo.
echo ============================================================
pause
