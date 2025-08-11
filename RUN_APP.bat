@echo off
:: ====================================
:: PPT Generator - One-Click Launcher
:: ====================================

:: Try Python launcher first (most reliable)
if exist "launch.py" (
    python launch.py
    if %errorlevel% equ 0 exit /b 0
)

:: Fallback to Node.js launcher
if exist "launch.js" (
    node launch.js
    if %errorlevel% equ 0 exit /b 0
)

:: Final fallback to batch script
if exist "start.bat" (
    call start.bat
    exit /b 0
)

echo Error: No launcher found!
pause