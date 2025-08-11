@echo off
echo ========================================
echo PowerPoint Generator - Quick Start
echo ========================================
echo.
echo This script will set up and run the application.
echo.

REM Check Python
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Python is not installed or not in PATH
    echo Please install Python 3.8+ from https://www.python.org/downloads/
    pause
    exit /b 1
)

REM Check Node
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Node.js is not installed or not in PATH
    echo Please install Node.js 16+ from https://nodejs.org/
    pause
    exit /b 1
)

echo [SETUP] Creating directories...
mkdir apps\backend\uploads 2>nul
mkdir apps\backend\templates 2>nul
mkdir apps\backend\outputs 2>nul
mkdir apps\backend\logs 2>nul

echo.
echo ========================================
echo BACKEND SETUP
echo ========================================
cd apps\backend

echo [1/3] Creating virtual environment...
if not exist "venv" (
    python -m venv venv
    echo Virtual environment created.
) else (
    echo Virtual environment already exists.
)

echo [2/3] Activating virtual environment...
call venv\Scripts\activate.bat

echo [3/3] Installing Python packages (Windows-compatible)...
echo This may take a few minutes on first run...

REM Upgrade pip first to avoid issues
python -m pip install --upgrade pip --quiet

REM Install packages one by one to handle any failures gracefully
echo Installing core packages...
pip install --no-cache-dir fastapi uvicorn pydantic pydantic-settings --quiet
if %errorlevel% neq 0 goto :install_error

echo Installing PowerPoint packages...
pip install --no-cache-dir python-pptx openpyxl pillow --quiet
if %errorlevel% neq 0 goto :install_error

echo Installing AI packages...
pip install --no-cache-dir google-generativeai --quiet
if %errorlevel% neq 0 goto :install_error

echo Installing data packages (pre-built wheels)...
pip install --only-binary :all: pandas==1.5.3 --quiet
pip install --only-binary :all: numpy==1.24.3 --quiet
if %errorlevel% neq 0 (
    echo Trying alternative numpy installation...
    pip install numpy --quiet
)

echo Installing visualization packages...
pip install --no-cache-dir matplotlib seaborn --quiet
if %errorlevel% neq 0 (
    echo Skipping visualization packages (optional)
)

echo Installing remaining packages...
pip install --no-cache-dir httpx aiofiles python-dotenv python-multipart sqlalchemy jinja2 --quiet

echo Backend packages installed successfully!

echo.
echo Starting backend server...
start /min cmd /k "cd %cd% && venv\Scripts\activate.bat && python start_server.py"

cd ..\..

echo.
echo ========================================
echo FRONTEND SETUP
echo ========================================
cd apps\frontend

echo [1/2] Installing npm packages...
if not exist "node_modules" (
    echo This may take a few minutes on first run...
    call npm install --silent
    if %errorlevel% neq 0 goto :npm_error
    echo Frontend packages installed successfully!
) else (
    echo Frontend packages already installed.
)

echo [2/2] Starting frontend server...
start /min cmd /k "cd %cd% && npm run dev"

cd ..\..

echo.
echo ========================================
echo APPLICATION STARTED SUCCESSFULLY!
echo ========================================
echo.
echo The application is now running at:
echo.
echo   Frontend:    http://localhost:5174
echo   Backend API: http://localhost:8000
echo   API Docs:    http://localhost:8000/docs
echo.
echo Opening browser in 5 seconds...
timeout /t 5 /nobreak >nul
start http://localhost:5174

echo.
echo Press any key to view the running servers...
pause >nul
exit /b 0

:install_error
echo.
echo ERROR: Failed to install Python packages.
echo.
echo Troubleshooting:
echo 1. Make sure you have an internet connection
echo 2. Try running: python -m pip install --upgrade pip
echo 3. If you're behind a proxy, configure pip proxy settings
echo.
pause
exit /b 1

:npm_error
echo.
echo ERROR: Failed to install npm packages.
echo.
echo Troubleshooting:
echo 1. Make sure you have an internet connection
echo 2. Try deleting node_modules folder and running again
echo 3. Check if npm is properly installed: npm --version
echo.
pause
exit /b 1