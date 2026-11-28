@echo off
chcp 65001 >nul
title Gifty Nifty — Упаковка проекта
color 0A

echo.
echo  [*] Создаю архив проекта...
echo.

:: Проверяем наличие PowerShell
where powershell >nul 2>nul
if %ERRORLEVEL% neq 0 (
    echo  [!] PowerShell не найден.
    echo  Попробуй вручную: выдели все файлы → правый клик → Отправить → Сжатая ZIP-папка
    pause
    exit /b 1
)

:: Создаём ZIP через PowerShell
powershell -Command "Compress-Archive -Path 'public','server','package.json','package-lock.json','README.md','start.bat' -DestinationPath 'GiftyNifty.zip' -Force"

if %ERRORLEVEL% equ 0 (
    echo.
    echo  ╔════════════════════════════════════╗
    echo  ║  ✓  Готово!                        ║
    echo  ║  Файл: GiftyNifty.zip              ║
    echo  ║  Расположение: текущая папка       ║
    echo  ╚════════════════════════════════════╝
    echo.
    echo  [*] Открываю папку с архивом...
    explorer /select,"%cd%\GiftyNifty.zip"
) else (
    echo  [!] Ошибка при создании архива
)

echo.
pause
