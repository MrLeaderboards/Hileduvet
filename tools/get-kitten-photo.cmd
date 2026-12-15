@echo off
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0get-kitten-photo.ps1"
timeout /t 5 >nul
