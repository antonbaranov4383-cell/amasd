@echo off
chcp 65001 >nul
title Gifty Nifty — Запуск...
color 0B

echo.
echo  ╔══════════════════════════════════════════╗
echo  ║                                          ║
echo  ║       ✨  GIFTY NIFTY  ✨                ║
echo  ║   Космический портал с кейсами          ║
echo  ║                                          ║
echo  ╚══════════════════════════════════════════╝
echo.

:: Проверка Node.js
where node >nul 2>nul
if %ERRORLEVEL% neq 0 (
    echo  [ОШИБКА] Node.js не найден!
    echo  Скачай и установи: https://nodejs.org/
    echo.
    pause
    exit /b 1
)

echo  [✓] Node.js найден: 
node --version
echo.

:: Установка зависимостей если нужно
if not exist "node_modules" (
    echo  [*] Установка зависимостей...
    echo.
    call npm install
    if %ERRORLEVEL% neq 0 (
        echo.
        echo  [ОШИБКА] Не удалось установить зависимости!
        pause
        exit /b 1
    )
    echo.
    echo  [✓] Зависимости установлены
    echo.
)

echo  [*] Запуск сервера и бота...
echo.
echo  ──────────────────────────────────────────
echo   Сайт:   http://localhost:3000
echo   Бот:    Запускается автоматически
echo  ──────────────────────────────────────────
echo.
echo  Для остановки нажми Ctrl+C
echo.

:: Запуск сервера
node server/index.js

:: Если сервер упал
echo.
echo  [!] Сервер остановлен.
pause
