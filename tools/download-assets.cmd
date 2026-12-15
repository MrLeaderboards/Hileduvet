@echo off
cd /d "%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0download-assets.ps1"
echo.
echo done - you can close this window.
timeout /t 8
