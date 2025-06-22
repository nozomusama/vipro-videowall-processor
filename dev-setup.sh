#!/bin/bash

echo "🔧 Setting up ViPro Development Environment"
echo "=========================================="

# Frontend setup
echo "📦 Setting up Frontend..."
cd frontend
if [ ! -d "node_modules" ]; then
    npm install
fi
cd ..

# Backend setup
echo "🐍 Setting up Backend..."
cd backend
if [ ! -d "venv" ]; then
    python3 -m venv venv
fi
source venv/bin/activate
pip install -r requirements.txt
cd ..

# Engine setup
echo "⚙️ Setting up C++ Engine..."
cd core_engine
if [ ! -d "build" ]; then
    mkdir build
fi
cd build
cmake ..
make -j$(nproc)
cd ../..

echo "✅ Development environment setup complete!"
echo ""
echo "To start development:"
echo "1. Frontend: cd frontend && npm run dev"
echo "2. Backend: cd backend && python main.py"
echo "3. Engine: cd core_engine/build && ./vipro_engine"