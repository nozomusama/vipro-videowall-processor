#!/bin/bash

echo "🚀 Starting ViPro Videowall Processor System"
echo "=========================================="

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker is not running. Please start Docker first."
    exit 1
fi

# Build and start all services
echo "📦 Building Docker containers..."
docker compose build

echo "🔧 Starting services..."
docker compose up -d

echo "⏳ Waiting for services to start..."
sleep 10

# Check service status
echo "📊 Service Status:"
echo "Frontend: http://localhost:3000"
echo "Backend API: http://localhost:8000"
echo "Engine gRPC: localhost:50051"

# Show logs
echo ""
echo "📋 Service logs (press Ctrl+C to stop watching):"
docker compose logs -f