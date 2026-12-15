@echo off
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0get-manrope.ps1"
timeout /t 5 >nul
