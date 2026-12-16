#!/bin/bash
# Quick start script for development

set -e

echo "💕 Starting Romantic Date Invitation System in development mode..."

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m'

# Check if we're in the right directory
if [ ! -d "backend" ] || [ ! -d "frontend" ] || [ ! -d "mobile" ]; then
    echo "Please run this script from the romantic-date-system root directory"
    exit 1
fi

# Function to check if port is in use
check_port() {
    if lsof -Pi :$1 -sTCP:LISTEN -t >/dev/null ; then
        echo "Port $1 is already in use"
        return 1
    fi
    return 0
}

echo -e "${BLUE}Checking ports...${NC}"
check_port 3000 || echo "Backend port 3000 busy"
check_port 5173 || echo "Frontend port 5173 busy"

# Install dependencies if needed
if [ ! -d "backend/node_modules" ]; then
    echo -e "${YELLOW}Installing backend dependencies...${NC}"
    cd backend && npm install && cd ..
fi

if [ ! -d "frontend/node_modules" ]; then
    echo -e "${YELLOW}Installing frontend dependencies...${NC}"
    cd frontend && npm install && cd ..
fi

if [ ! -d "mobile/node_modules" ]; then
    echo -e "${YELLOW}Installing mobile dependencies...${NC}"
    cd mobile && npm install && cd ..
fi

# Create .env files if they don't exist
if [ ! -f "backend/.env" ]; then
    echo -e "${YELLOW}Creating backend .env from example...${NC}"
    cp backend/.env.example backend/.env
    echo "Please edit backend/.env with your VAPID keys!"
fi

# Start backend
echo -e "${GREEN}Starting backend on port 3000...${NC}"
cd backend && npm run dev &
BACKEND_PID=$!
cd ..

# Wait for backend to start
sleep 3

# Start frontend
echo -e "${GREEN}Starting frontend on port 5173...${NC}"
cd frontend && npm run dev &
FRONTEND_PID=$!
cd ..

# Function to cleanup on exit
cleanup() {
    echo -e "\n${YELLOW}Shutting down...${NC}"
    kill $BACKEND_PID $FRONTEND_PID 2>/dev/null || true
    exit 0
}

trap cleanup SIGINT SIGTERM

echo -e "${GREEN}✨ Development servers started!${NC}"
echo -e "  Backend:  ${BLUE}http://localhost:3000${NC}"
echo -e "  Frontend: ${BLUE}http://localhost:5173${NC}"
echo -e "  Mobile:   Run ${YELLOW}cd mobile && npx expo start${NC} in another terminal"
echo ""
echo "Press Ctrl+C to stop all servers"

# Wait for processes
wait $BACKEND_PID $FRONTEND_PID