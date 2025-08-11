# PowerShell script for running PPT Generator
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "    PPT Generator - PowerShell Launcher" -ForegroundColor Cyan  
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Check Python
try {
    python --version | Out-Null
} catch {
    Write-Host "[ERROR] Python is not installed" -ForegroundColor Red
    Write-Host "Please install Python 3.8+ from https://python.org" -ForegroundColor Yellow
    Read-Host "Press Enter to exit"
    exit 1
}

# Check Node.js
try {
    node --version | Out-Null
} catch {
    Write-Host "[ERROR] Node.js is not installed" -ForegroundColor Red
    Write-Host "Please install Node.js from https://nodejs.org" -ForegroundColor Yellow
    Read-Host "Press Enter to exit"
    exit 1
}

# Backend setup
Write-Host "[1/4] Preparing Backend..." -ForegroundColor Green
Set-Location "$PSScriptRoot\apps\backend"

if (-not (Test-Path "venv")) {
    Write-Host "Creating virtual environment..." -ForegroundColor Yellow
    python -m venv venv
    & ".\venv\Scripts\Activate.ps1"
    Write-Host "Installing backend dependencies..." -ForegroundColor Yellow
    if (Test-Path "requirements-windows.txt") {
        pip install -q -r requirements-windows.txt
    } else {
        pip install -q -r requirements.txt
    }
}

# Start backend
Write-Host "[2/4] Starting Backend Server..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "& '$PSScriptRoot\apps\backend\venv\Scripts\Activate.ps1'; python '$PSScriptRoot\apps\backend\start_server.py'" -WindowStyle Minimized

Start-Sleep -Seconds 2

# Frontend setup
Write-Host "[3/4] Preparing Frontend..." -ForegroundColor Green
Set-Location "$PSScriptRoot\apps\frontend"

if (-not (Test-Path "node_modules")) {
    Write-Host "Installing frontend dependencies..." -ForegroundColor Yellow
    npm install --silent
}

# Start frontend
Write-Host "[4/4] Starting Frontend Server..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot\apps\frontend'; npm run dev" -WindowStyle Minimized

Set-Location $PSScriptRoot

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "    Application Started Successfully!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Backend API: " -NoNewline; Write-Host "http://localhost:8000" -ForegroundColor Yellow
Write-Host "API Docs:    " -NoNewline; Write-Host "http://localhost:8000/docs" -ForegroundColor Yellow
Write-Host "Frontend:    " -NoNewline; Write-Host "http://localhost:5175" -ForegroundColor Yellow
Write-Host ""

Start-Sleep -Seconds 3
Start-Process "http://localhost:5175"

Write-Host "Press any key to exit (services will continue running)..."
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")