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
    echo  Download: https://nodejs.org/
    echo.
    pause
    exit /b 1
)

echo  [OK] Node.js found:
node --version
echo.
echo  [*] Starting server and bot...
echo.
echo  --------------------------------------------
echo   Site: http://localhost:3000
echo   Bot:  Starting automatically
echo  --------------------------------------------
echo.
echo  Press Ctrl+C to stop
echo.

:: Start the server (NO npm install needed!)
node server/index.js

:: If server crashed
echo.
echo  [!] Server stopped.
pause
