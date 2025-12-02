#!/bin/bash

# PlantPal Quick Setup Script
# This script automates the setup process for PlantPal

echo "🌱 PlantPal Setup Script"
echo "======================="
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to print colored output
print_success() {
    echo -e "${GREEN}✓ $1${NC}"
}

print_error() {
    echo -e "${RED}✗ $1${NC}"
}

print_info() {
    echo -e "${YELLOW}→ $1${NC}"
}

# Check if Docker is running
print_info "Checking Docker..."
if ! docker info > /dev/null 2>&1; then
    print_error "Docker is not running. Please start Docker Desktop."
    exit 1
fi
print_success "Docker is running"

# Check current directory
if [ ! -f "docker-compose.yml" ]; then
    print_error "Please run this script from the PlantPal root directory"
    exit 1
fi

# Step 1: Install root dependencies
print_info "Installing frontend dependencies..."
npm install
if [ $? -eq 0 ]; then
    print_success "Frontend dependencies installed"
else
    print_error "Failed to install frontend dependencies"
    exit 1
fi

# Step 2: Install backend dependencies
print_info "Installing backend dependencies..."
cd Backend
npm install
if [ $? -eq 0 ]; then
    print_success "Backend dependencies installed"
else
    print_error "Failed to install backend dependencies"
    exit 1
fi

# Step 3: Start MySQL with Docker
print_info "Starting MySQL container..."
cd ..
docker-compose up -d
if [ $? -eq 0 ]; then
    print_success "MySQL container started"
else
    print_error "Failed to start MySQL container"
    exit 1
fi

# Wait for MySQL to be ready
print_info "Waiting for MySQL to be ready..."
sleep 10

# Check if MySQL is healthy
print_info "Checking MySQL health..."
for i in {1..30}; do
    if docker exec plantpal_mysql mysqladmin ping -h localhost -u root -prootpassword --silent > /dev/null 2>&1; then
        print_success "MySQL is ready"
        break
    fi
    if [ $i -eq 30 ]; then
        print_error "MySQL failed to start properly"
        exit 1
    fi
    echo -n "."
    sleep 2
done

# Step 4: Generate Prisma Client
print_info "Generating Prisma Client..."
cd Backend
npm run prisma:generate
if [ $? -eq 0 ]; then
    print_success "Prisma Client generated"
else
    print_error "Failed to generate Prisma Client"
    exit 1
fi

# Step 5: Run Prisma migrations
print_info "Running database migrations..."
npm run prisma:migrate -- --name init
if [ $? -eq 0 ]; then
    print_success "Database migrations completed"
else
    print_error "Failed to run migrations"
    exit 1
fi

# Step 6: Test backend health
print_info "Starting backend server for health check..."
npm run dev &
BACKEND_PID=$!
sleep 5

# Test health endpoint
if curl -s http://localhost:5174/api/health | grep -q "ok"; then
    print_success "Backend server is healthy"
else
    print_error "Backend server health check failed"
fi

# Kill backend process
kill $BACKEND_PID 2>/dev/null

echo ""
echo "=========================================="
echo -e "${GREEN}🎉 Setup Complete!${NC}"
echo "=========================================="
echo ""
echo "To start the application:"
echo ""
echo "1. Start Backend (in Backend directory):"
echo "   cd Backend && npm run dev"
echo ""
echo "2. Start Frontend (in new terminal, from root):"
echo "   npm run dev"
echo ""
echo "3. Open browser:"
echo "   http://localhost:5173"
echo ""
echo "=========================================="
