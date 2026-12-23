@echo off
rem Serve the game on localhost so that Chrome remembers the microphone permission.
rem Close the minimized "Japanglish" window to stop the server.
setlocal
set PORT=8781
set URL=http://localhost:%PORT%/
curl -s -o nul --max-time 1 %URL%judge.js && goto open
where python >nul 2>nul || (echo Python was not found. & pause & exit /b 1)
start "Japanglish" /min python -m http.server %PORT% --bind 127.0.0.1 --directory "%~dp0."
for /l %%i in (1,1,15) do (
  curl -s -o nul --max-time 1 %URL%judge.js && goto open
  ping -n 2 127.0.0.1 >nul
)
echo The server did not start.
pause
exit /b 1
:open
start "" chrome %URL% 2>nul || start "" %URL%
