@echo off
cd /d "%~dp0"
where node >nul 2>nul || (echo Please install Node.js 20.9 or newer from https://nodejs.org & pause & exit /b 1)
call npm install || (pause & exit /b 1)
call npm run build || (pause & exit /b 1)
echo Open http://localhost:3000 once the server is ready.
call npm start
pause
