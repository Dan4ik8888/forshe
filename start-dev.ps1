# Quick start script for development (PowerShell)

Write-Host "💕 Starting Romantic Date Invitation System in development mode..." -ForegroundColor Magenta

# Check if we're in the right directory
if (-not (Test-Path "backend") -or -not (Test-Path "frontend") -or -not (Test-Path "mobile")) {
    Write-Host "Please run this script from the romantic-date-system root directory" -ForegroundColor Red
    exit 1
}

# Function to check if port is in use
function Check-Port {
    param($Port)
    $listener = [System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Loopback, $Port)
    try {
        $listener.Start()
        $listener.Stop()
        return $true
    } catch {
        return $false
    }
}

Write-Host "Checking ports..." -ForegroundColor Blue
if (-not (Check-Port 3000)) { Write-Host "Backend port 3000 busy" -ForegroundColor Yellow }
if (-not (Check-Port 5173)) { Write-Host "Frontend port 5173 busy" -ForegroundColor Yellow }

# Install dependencies if needed
if (-not (Test-Path "backend/node_modules")) {
    Write-Host "Installing backend dependencies..." -ForegroundColor Yellow
    Set-Location backend
    npm install
    Set-Location ..
}

if (-not (Test-Path "frontend/node_modules")) {
    Write-Host "Installing frontend dependencies..." -ForegroundColor Yellow
    Set-Location frontend
    npm install
    Set-Location ..
}

if (-not (Test-Path "mobile/node_modules")) {
    Write-Host "Installing mobile dependencies..." -ForegroundColor Yellow
    Set-Location mobile
    npm install
    Set-Location ..
}

# Create .env files if they don't exist
if (-not (Test-Path "backend/.env")) {
    Write-Host "Creating backend .env from example..." -ForegroundColor Yellow
    Copy-Item "backend/.env.example" "backend/.env"
    Write-Host "Please edit backend/.env with your VAPID keys!" -ForegroundColor Yellow
}

# Start backend
Write-Host "Starting backend on port 3000..." -ForegroundColor Green
$backendJob = Start-Job -ScriptBlock {
    Set-Location $using:pwd/backend
    npm run dev
}

# Wait for backend to start
Start-Sleep -Seconds 3

# Start frontend
Write-Host "Starting frontend on port 5173..." -ForegroundColor Green
$frontendJob = Start-Job -ScriptBlock {
    Set-Location $using:pwd/frontend
    npm run dev
}

Write-Host "`n✨ Development servers started!" -ForegroundColor Green
Write-Host "  Backend:  http://localhost:3000" -ForegroundColor Blue
Write-Host "  Frontend: http://localhost:5173" -ForegroundColor Blue
Write-Host "  Mobile:   Run 'cd mobile && npx expo start' in another terminal" -ForegroundColor Yellow
Write-Host ""
Write-Host "Press Ctrl+C to stop all servers"

# Wait for Ctrl+C
try {
    while ($true) { Start-Sleep -Seconds 1 }
} catch {
    Write-Host "`nShutting down..." -ForegroundColor Yellow
    Stop-Job $backendJob, $frontendJob
    Remove-Job $backendJob, $frontendJob -Force
}