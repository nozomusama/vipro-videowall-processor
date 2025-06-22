#!/bin/bash

echo "🚀 Starting ViPro Videowall Processor System (Frontend + Backend)"
echo "============================================================="

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker is not running. Please start Docker first."
    echo "Run: sudo systemctl start docker"
    exit 1
fi

# Build and start frontend and backend services
echo "📦 Building Docker containers..."
docker compose -f docker-compose-simple.yml build

echo "🔧 Starting services..."
docker compose -f docker-compose-simple.yml up -d

echo "⏳ Waiting for services to start..."
sleep 10

# Check service status
echo "📊 Service Status:"
echo "✅ Frontend: http://localhost:3000"
echo "✅ Backend API: http://localhost:8000"
echo ""
echo "🔍 Checking health..."
curl -s http://localhost:8000/health > /dev/null 2>&1 && echo "✅ Backend is healthy" || echo "⚠️  Backend is starting..."

# Show logs
echo ""
echo "📋 Service logs (press Ctrl+C to stop watching):"
docker compose -f docker-compose-simple.yml logs -f