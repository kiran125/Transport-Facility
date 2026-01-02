# Transport Facility Management - Setup Script
# Run this in PowerShell to set up and test the project

Write-Host "🚗 Transport Facility Management - Setup Script" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""

# Check if Node.js is installed
Write-Host "Checking prerequisites..." -ForegroundColor Yellow
$nodeVersion = node --version 2>$null
if ($nodeVersion) {
    Write-Host "✅ Node.js installed: $nodeVersion" -ForegroundColor Green
} else {
    Write-Host "❌ Node.js not found. Please install Node.js v18+ from https://nodejs.org" -ForegroundColor Red
    exit 1
}

$npmVersion = npm --version 2>$null
if ($npmVersion) {
    Write-Host "✅ npm installed: v$npmVersion" -ForegroundColor Green
} else {
    Write-Host "❌ npm not found. Please install Node.js from https://nodejs.org" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "What would you like to do?" -ForegroundColor Cyan
Write-Host "1. Install dependencies" -ForegroundColor White
Write-Host "2. Run development server" -ForegroundColor White
Write-Host "3. Run tests" -ForegroundColor White
Write-Host "4. Build for production" -ForegroundColor White
Write-Host "5. Build for GitHub Pages" -ForegroundColor White
Write-Host "6. Initialize Git repository" -ForegroundColor White
Write-Host "7. Complete setup (install + test)" -ForegroundColor White
Write-Host "0. Exit" -ForegroundColor White
Write-Host ""

$choice = Read-Host "Enter your choice (0-7)"

switch ($choice) {
    "1" {
        Write-Host ""
        Write-Host "📦 Installing dependencies..." -ForegroundColor Yellow
        npm install
        Write-Host ""
        Write-Host "✅ Dependencies installed successfully!" -ForegroundColor Green
        Write-Host "Run 'npm start' to start the development server" -ForegroundColor Cyan
    }
    "2" {
        Write-Host ""
        Write-Host "🚀 Starting development server..." -ForegroundColor Yellow
        Write-Host "The app will open at http://localhost:4200" -ForegroundColor Cyan
        Write-Host ""
        npm start
    }
    "3" {
        Write-Host ""
        Write-Host "🧪 Running unit tests..." -ForegroundColor Yellow
        npm test
    }
    "4" {
        Write-Host ""
        Write-Host "🏗️  Building for production..." -ForegroundColor Yellow
        npm run build
        Write-Host ""
        Write-Host "✅ Build complete! Check dist/transport-facility folder" -ForegroundColor Green
    }
    "5" {
        Write-Host ""
        Write-Host "🏗️  Building for GitHub Pages..." -ForegroundColor Yellow
        npm run build:prod
        Write-Host ""
        Write-Host "✅ Build complete! Ready for deployment" -ForegroundColor Green
        Write-Host "Deploy with: npx angular-cli-ghpages --dir=dist/transport-facility" -ForegroundColor Cyan
    }
    "6" {
        Write-Host ""
        Write-Host "📝 Initializing Git repository..." -ForegroundColor Yellow
        
        if (Test-Path ".git") {
            Write-Host "Git repository already initialized!" -ForegroundColor Yellow
        } else {
            git init
            Write-Host "✅ Git initialized!" -ForegroundColor Green
        }
        
        Write-Host ""
        Write-Host "Next steps:" -ForegroundColor Cyan
        Write-Host "1. git add ." -ForegroundColor White
        Write-Host "2. git commit -m 'feat: complete Transport Facility Management System'" -ForegroundColor White
        Write-Host "3. git remote add origin https://github.com/YOUR_USERNAME/Transport-Facility.git" -ForegroundColor White
        Write-Host "4. git push -u origin main" -ForegroundColor White
    }
    "7" {
        Write-Host ""
        Write-Host "🚀 Running complete setup..." -ForegroundColor Yellow
        Write-Host ""
        
        Write-Host "Step 1/2: Installing dependencies..." -ForegroundColor Cyan
        npm install
        
        if ($LASTEXITCODE -eq 0) {
            Write-Host "✅ Dependencies installed!" -ForegroundColor Green
            Write-Host ""
            
            Write-Host "Step 2/2: Running tests..." -ForegroundColor Cyan
            npm test -- --watch=false --browsers=ChromeHeadless
            
            if ($LASTEXITCODE -eq 0) {
                Write-Host ""
                Write-Host "✅ All tests passed!" -ForegroundColor Green
                Write-Host ""
                Write-Host "🎉 Setup complete! Your project is ready!" -ForegroundColor Green
                Write-Host ""
                Write-Host "Next steps:" -ForegroundColor Cyan
                Write-Host "1. Run 'npm start' to start development server" -ForegroundColor White
                Write-Host "2. Open http://localhost:4200 in your browser" -ForegroundColor White
                Write-Host "3. Check README.md for more information" -ForegroundColor White
            } else {
                Write-Host "⚠️  Some tests failed. Please review the output above." -ForegroundColor Yellow
            }
        } else {
            Write-Host "❌ Installation failed. Please check the errors above." -ForegroundColor Red
        }
    }
    "0" {
        Write-Host ""
        Write-Host "👋 Goodbye!" -ForegroundColor Cyan
        exit 0
    }
    default {
        Write-Host ""
        Write-Host "❌ Invalid choice. Please run the script again." -ForegroundColor Red
        exit 1
    }
}

Write-Host ""
Write-Host "================================================" -ForegroundColor Cyan
Write-Host "For more help, check:" -ForegroundColor Cyan
Write-Host "- README.md - Full documentation" -ForegroundColor White
Write-Host "- QUICKSTART.md - Quick start guide" -ForegroundColor White
Write-Host "- GETTING_STARTED.md - Step-by-step guide" -ForegroundColor White
Write-Host "================================================" -ForegroundColor Cyan
