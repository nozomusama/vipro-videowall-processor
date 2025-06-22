#!/bin/bash

echo "🚀 Starting ViPro Application (Simple Mode)"
echo "=========================================="

# Start simple backend in background
echo "🐍 Starting Simple Backend Server..."
python3 simple-backend.py &
BACKEND_PID=$!

# Wait a moment for backend to start
sleep 2

# Start frontend
echo "🌐 Starting Frontend Development Server..."
cd frontend
npm run dev &
FRONTEND_PID=$!

echo ""
echo "✅ ViPro Application Started!"
echo "📍 Frontend: http://localhost:3000 (or next available port)"
echo "🔧 Backend API: http://localhost:8000"
echo ""
echo "Press Ctrl+C to stop all services"

# Function to stop all services
cleanup() {
    echo ""
    echo "🛑 Stopping ViPro Application..."
    kill $BACKEND_PID 2>/dev/null
    kill $FRONTEND_PID 2>/dev/null
    pkill -f "npm run dev" 2>/dev/null
    pkill -f "simple-backend.py" 2>/dev/null
    echo "✅ All services stopped"
    exit 0
}

# Set up signal handlers
trap cleanup SIGINT SIGTERM

# Wait for processes
wait