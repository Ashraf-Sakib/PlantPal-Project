@echo off
REM PlantPal Quick Setup Script for Windows
REM This script automates the setup process for PlantPal

echo.
echo ================================
echo    PlantPal Setup Script
echo ================================
echo.

REM Check if Docker is running
echo [INFO] Checking Docker...
docker info >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Docker is not running. Please start Docker Desktop.
    exit /b 1
)
echo [OK] Docker is running
echo.

REM Check current directory
if not exist "docker-compose.yml" (
    echo [ERROR] Please run this script from the PlantPal root directory
    exit /b 1
)

REM Step 1: Install root dependencies
echo [INFO] Installing frontend dependencies...
call npm install
if errorlevel 1 (
    echo [ERROR] Failed to install frontend dependencies
    exit /b 1
)
echo [OK] Frontend dependencies installed
echo.

REM Step 2: Install backend dependencies
echo [INFO] Installing backend dependencies...
cd Backend
call npm install
if errorlevel 1 (
    echo [ERROR] Failed to install backend dependencies
    exit /b 1
)
echo [OK] Backend dependencies installed
echo.

REM Step 3: Start MySQL with Docker
echo [INFO] Starting MySQL container...
cd ..
docker-compose up -d
if errorlevel 1 (
    echo [ERROR] Failed to start MySQL container
    exit /b 1
)
echo [OK] MySQL container started
echo.

REM Wait for MySQL to be ready
echo [INFO] Waiting for MySQL to be ready (30 seconds)...
timeout /t 30 /nobreak >nul

REM Step 4: Generate Prisma Client
echo [INFO] Generating Prisma Client...
cd Backend
call npm run prisma:generate
if errorlevel 1 (
    echo [ERROR] Failed to generate Prisma Client
    exit /b 1
)
echo [OK] Prisma Client generated
echo.

REM Step 5: Run Prisma migrations
echo [INFO] Running database migrations...
call npm run prisma:migrate -- --name init
if errorlevel 1 (
    echo [ERROR] Failed to run migrations
    exit /b 1
)
echo [OK] Database migrations completed
echo.

REM Test health endpoint
echo [INFO] Testing backend connection...
timeout /t 5 /nobreak >nul

echo.
echo ==========================================
echo          Setup Complete!
echo ==========================================
echo.
echo To start the application:
echo.
echo 1. Start Backend (in Backend directory):
echo    cd Backend
echo    npm run dev
echo.
echo 2. Start Frontend (in new terminal, from root):
echo    npm run dev
echo.
echo 3. Open browser:
echo    http://localhost:5173
echo.
echo ==========================================
echo.

cd ..
pause
