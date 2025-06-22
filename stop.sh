#!/bin/bash

echo "🛑 Stopping ViPro Videowall Processor System"
echo "==========================================="

# Stop all services
docker compose down

echo "✅ All services stopped successfully"