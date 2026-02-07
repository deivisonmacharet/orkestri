#!/bin/bash

echo "======================================="
echo "Orkestri - Quick Start Script"
echo "======================================="
echo ""

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Error: Docker is not running"
    echo "Please start Docker and try again"
    exit 1
fi

echo "✓ Docker is running"

# Check if MySQL container exists
if ! docker ps -a | grep -q mysql; then
    echo "❌ Error: MySQL container not found"
    echo "Please ensure MySQL is running with container name 'mysql'"
    exit 1
fi

echo "✓ MySQL container found"

# Check if traefik-net network exists
if ! docker network ls | grep -q traefik-net; then
    echo "❌ Error: traefik-net network not found"
    echo "Creating traefik-net network..."
    docker network create traefik-net
fi

echo "✓ traefik-net network ready"

# Build images
echo ""
echo "Building Docker images..."
docker-compose build

if [ $? -ne 0 ]; then
    echo "❌ Error: Failed to build images"
    exit 1
fi

echo "✓ Images built successfully"

# Start services
echo ""
echo "Starting services..."
docker-compose up -d

if [ $? -ne 0 ]; then
    echo "❌ Error: Failed to start services"
    exit 1
fi

echo "✓ Services started successfully"

# Wait for backend to be ready
echo ""
echo "Waiting for backend to be ready..."
sleep 10

# Check if services are running
echo ""
echo "Checking service status..."
docker-compose ps

echo ""
echo "======================================="
echo "✓ Orkestri is now running!"
echo "======================================="
echo ""
echo "Access the application:"
echo "  Frontend: http://orkestri.local"
echo "  Backend API: http://api.orkestri.local"
echo "  API Docs: http://api.orkestri.local/docs"
echo ""
echo "Next steps:"
echo "1. Add to /etc/hosts:"
echo "   127.0.0.1 orkestri.local"
echo "   127.0.0.1 api.orkestri.local"
echo ""
echo "2. Create admin user:"
echo "   See README.md for instructions"
echo ""
echo "View logs:"
echo "  docker-compose logs -f"
echo ""
echo "Stop services:"
echo "  docker-compose down"
echo ""
