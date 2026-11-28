@echo off
title Gifty Nifty - Starting...
color 0B

echo.
echo  ============================================
echo       *  GIFTY NIFTY - Launcher  *
echo  ============================================
echo.

:: Check Node.js
where node >nul 2>nul
if %ERRORLEVEL% neq 0 (
    echo  [ERROR] Node.js not found!
    echo  Download and install: https://nodejs.org/
    echo.
    pause
    exit /b 1
)

echo  [OK] Node.js found:
node --version
echo.

:: Install dependencies if needed
if not exist "node_modules\express" (
    echo  [*] Installing dependencies...
    echo.
    
    :: Try default registry first
    call npm install
    
    if %ERRORLEVEL% neq 0 (
        echo.
        echo  [!] Default registry failed, trying mirror...
        npm config set registry https://registry.npmmirror.com
        call npm install
        
        if %ERRORLEVEL% neq 0 (
            echo.
            echo  [ERROR] Failed to install dependencies!
            echo.
            echo  Possible solutions:
            echo  1. Check your internet connection
            echo  2. Try VPN if you have one
            echo  3. Run manually: npm install
            echo  4. Try: npm config set registry https://registry.npmmirror.com
            echo.
            pause
            exit /b 1
        )
    )
    
    echo.
    echo  [OK] Dependencies installed
    echo.
)

echo  [*] Starting server and bot...
echo.
echo  --------------------------------------------
echo   Site: http://localhost:3000
echo   Bot:  Starting automatically
echo  --------------------------------------------
echo.
echo  Press Ctrl+C to stop
echo.

:: Start the server
node server/index.js

:: If server crashed
echo.
echo  [!] Server stopped.
pause
