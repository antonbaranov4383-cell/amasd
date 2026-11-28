@echo off
title Gifty Nifty - Pack ZIP
color 0A

echo.
echo  [*] Creating ZIP archive...
echo.

:: Check PowerShell
where powershell >nul 2>nul
if %ERRORLEVEL% neq 0 (
    echo  [!] PowerShell not found.
    echo  Try manually: select all files - right click - Send to - Compressed ZIP folder
    pause
    exit /b 1
)

:: Create ZIP via PowerShell
powershell -Command "Compress-Archive -Path 'public','server','package.json','package-lock.json','README.md','start.bat' -DestinationPath 'GiftyNifty.zip' -Force"

if %ERRORLEVEL% equ 0 (
    echo.
    echo  ==========================================
    echo   [OK] Done!
    echo   File: GiftyNifty.zip
    echo   Location: current folder
    echo  ==========================================
    echo.
    echo  [*] Opening folder with archive...
    explorer /select,"%cd%\GiftyNifty.zip"
) else (
    echo  [!] Error creating archive
)

echo.
pause
