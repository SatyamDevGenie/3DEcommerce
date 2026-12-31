@echo off
cd /d "%~dp0"
if not exist node_modules call npm install
if not exist dist\index.html call npm run build
echo.
echo Proxera Mall is starting. Keep this window open during the demo.
echo To open it on a phone, use the Network address below (same Wi-Fi).
echo.
call npx vite preview --port 4173 --open
pause
