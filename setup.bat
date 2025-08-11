@echo off
echo ========================================
echo Setting up PowerPoint Generator
echo ========================================
echo.

REM Create necessary directories for backend
echo Creating backend directories...
mkdir apps\backend\uploads 2>nul
mkdir apps\backend\templates 2>nul
mkdir apps\backend\outputs 2>nul
mkdir apps\backend\logs 2>nul

REM Create necessary directories for frontend
echo Creating frontend directories...
mkdir apps\frontend\public\templates 2>nul

REM Copy sample template if exists
if exist "assets\templates\*.pptx" (
    echo Copying sample templates...
    xcopy /s /y "assets\templates\*.pptx" "apps\backend\templates\" >nul
)

REM Check Python installation
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo.
    echo WARNING: Python is not installed or not in PATH
    echo Please install Python 3.8+ from https://www.python.org/downloads/
) else (
    echo Python is installed: 
    python --version
)

REM Check Node.js installation
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo.
    echo WARNING: Node.js is not installed or not in PATH
    echo Please install Node.js 16+ from https://nodejs.org/
) else (
    echo Node.js is installed: 
    node --version
)

echo.
echo ========================================
echo Setup complete!
echo ========================================
echo.
echo Next steps:
echo 1. Run 'start.bat' to launch the application
echo 2. Open http://localhost:5174 in your browser
echo.
pause