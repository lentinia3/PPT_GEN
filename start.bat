@echo off
echo ========================================
echo Starting PowerPoint Generator Application
echo ========================================
echo.

REM Check if Python is installed
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo Error: Python is not installed or not in PATH
    pause
    exit /b 1
)

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo Error: Node.js is not installed or not in PATH
    pause
    exit /b 1
)

echo [1/4] Installing backend dependencies...
cd apps\backend
if not exist "venv" (
    echo Creating Python virtual environment...
    python -m venv venv
)

echo Activating virtual environment...
call venv\Scripts\activate.bat

echo Installing Python packages...
if exist "requirements-windows.txt" (
    pip install -q -r requirements-windows.txt
) else (
    pip install -q -r requirements.txt
)

echo.
echo [2/4] Starting backend server...
start cmd /k "venv\Scripts\activate.bat && python start_server.py"

echo.
echo [3/4] Installing frontend dependencies...
cd ..\frontend
if not exist "node_modules" (
    echo Installing npm packages...
    call npm install
)

echo.
echo [4/4] Starting Frontend Server...
start "PPT Frontend - Port 5175" /min cmd /k "npm run dev"

cd /d "%~dp0"

echo.
echo ========================================
echo Application is starting...
echo ========================================
echo.
echo Backend API: http://localhost:8000
echo API Docs:    http://localhost:8000/docs
echo Frontend:    http://localhost:5174
echo.
echo Press any key to open the application in your browser...
pause >nul

start http://localhost:5174

echo.
echo Application is running!
echo Close this window to keep the servers running.
pause