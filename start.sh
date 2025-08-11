#!/bin/bash

echo "========================================"
echo "Starting PowerPoint Generator Application"
echo "========================================"
echo ""

# Check if Python is installed
if ! command -v python3 &> /dev/null; then
    echo "Error: Python 3 is not installed"
    exit 1
fi

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "Error: Node.js is not installed"
    exit 1
fi

echo "[1/4] Installing backend dependencies..."
cd apps/backend

# Create virtual environment if it doesn't exist
if [ ! -d "venv" ]; then
    echo "Creating Python virtual environment..."
    python3 -m venv venv
fi

# Activate virtual environment
echo "Activating virtual environment..."
source venv/bin/activate

# Install Python packages
echo "Installing Python packages..."
pip install -q -r requirements.txt

echo ""
echo "[2/4] Starting backend server..."
# Start backend in background
python start_server.py &
BACKEND_PID=$!

echo ""
echo "[3/4] Installing frontend dependencies..."
cd ../frontend

# Install npm packages if node_modules doesn't exist
if [ ! -d "node_modules" ]; then
    echo "Installing npm packages..."
    npm install
fi

echo ""
echo "[4/4] Starting frontend development server..."
# Start frontend in background
npm run dev &
FRONTEND_PID=$!

cd ../..

echo ""
echo "========================================"
echo "Application is starting..."
echo "========================================"
echo ""
echo "Backend API: http://localhost:8000"
echo "API Docs:    http://localhost:8000/docs"
echo "Frontend:    http://localhost:5174"
echo ""
echo "Opening application in browser..."
sleep 3

# Open browser (works on macOS and most Linux distros)
if [[ "$OSTYPE" == "darwin"* ]]; then
    open http://localhost:5174
elif [[ "$OSTYPE" == "linux-gnu"* ]]; then
    xdg-open http://localhost:5174
fi

echo ""
echo "Application is running!"
echo "Press Ctrl+C to stop all servers"

# Wait for interrupt
trap "kill $BACKEND_PID $FRONTEND_PID; exit" INT
wait