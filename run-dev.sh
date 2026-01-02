#!/bin/bash
set -e

echo "=== Development Environment Setup ==="

# Detect Python 3.11+
if command -v python3.11 &>/dev/null; then
    PY_CMD=python3.11
elif command -v python3.12 &>/dev/null; then
    PY_CMD=python3.12
elif command -v python3 &>/dev/null; then
    PY_CMD=python3
else
    echo "Error: Python 3.11+ not found. Install it first."
    exit 1
fi

PY_VER=$($PY_CMD --version | awk '{print $2}')
echo "Using Python $PY_VER ($PY_CMD)"

# Create Python venv if missing
if [ ! -d "backend/.venv" ]; then
    echo "Creating Python virtual environment..."
    $PY_CMD -m venv backend/.venv
fi

# Activate venv
source backend/.venv/bin/activate

# Upgrade pip and install backend deps
echo "Installing backend dependencies..."
python -m pip install --upgrade pip > /dev/null
pip install -r backend/requirements.txt

# Install root JS deps (for concurrently)
if [ ! -f "node_modules/.bin/concurrently" ]; then
    echo "Installing root JS dependencies..."
    npm install
fi

# Install frontend deps
if [ ! -d "frontend/node_modules" ]; then
    echo "Installing frontend dependencies..."
    npm install --prefix frontend
fi

# Copy env files if missing
[ ! -f "backend/.env" ] && [ -f "backend/.env.example" ] && cp backend/.env.example backend/.env
[ ! -f "frontend/.env" ] && [ -f "frontend/.env.example" ] && cp frontend/.env.example frontend/.env

# Create logs directory
mkdir -p logs

# Generate log filename
LOG_FILE="logs/dev-$(date +%Y-%m-%d_%H-%M-%S).log"

echo ""
echo "Starting dev servers (API on 4000, Web on 5173)..."
echo "Logging to $LOG_FILE"
echo "Press Ctrl+C to stop"
echo ""

# Run dev servers with logging
npm run dev 2>&1 | tee "$LOG_FILE"

echo ""
echo "Dev servers stopped."
