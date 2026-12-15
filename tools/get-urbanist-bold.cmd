@echo off
cd /d "%~dp0.."
powershell -NoProfile -ExecutionPolicy Bypass -Command "$ProgressPreference='SilentlyContinue'; [Net.ServicePointManager]::SecurityProtocol='Tls12'; $b='https://cdn.jsdelivr.net/npm/@fontsource/urbanist@5/files/'; & { foreach($s in 'latin','latin-ext'){ $o=\"fonts\urbanist-$s-700.woff2\"; try { Invoke-WebRequest -Uri ($b+\"urbanist-$s-700-normal.woff2\") -OutFile $o -UseBasicParsing; \"OK $o $((Get-Item $o).Length) bytes\" } catch { \"FAIL $o $_\" } } } | Tee-Object -FilePath tools\font-log.txt"
timeout /t 5 >nul
