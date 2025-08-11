@echo off
echo ========================================
echo    Stopping PPT Generator Services
echo ========================================
echo.

echo Stopping Backend Server...
taskkill /FI "WindowTitle eq PPT Backend*" /T /F >nul 2>&1
if %errorlevel% equ 0 (
    echo [OK] Backend server stopped
) else (
    echo [INFO] Backend server was not running
)

echo Stopping Frontend Server...  
taskkill /FI "WindowTitle eq PPT Frontend*" /T /F >nul 2>&1
if %errorlevel% equ 0 (
    echo [OK] Frontend server stopped
) else (
    echo [INFO] Frontend server was not running
)

:: Also try to kill by process name as backup
taskkill /IM "node.exe" /F >nul 2>&1
taskkill /IM "python.exe" /F >nul 2>&1

echo.
echo ========================================
echo    All Services Stopped
echo ========================================
echo.
pause