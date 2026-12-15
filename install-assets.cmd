@echo off
cd /d "%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0install-assets.ps1"
echo.
echo Finished. This window closes in 15 seconds.
timeout /t 15 >nul
