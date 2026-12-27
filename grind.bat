@echo off
rem Double-click to open the Grind board and choose where to access it.
cd /d "%~dp0"
rem First run: install the Claude Agent SDK (Agent and OA Simulator) and the Monaco code editor (OA Simulator).
rem Everything else works without them.
set NEED=
if not exist "node_modules\@anthropic-ai\claude-agent-sdk" set NEED=1
if not exist "node_modules\monaco-editor" set NEED=1
if defined NEED (
  echo Installing what the Agent and the OA Simulator need. This happens once.
  call npm install --no-fund --no-audit
)

echo.
echo ============================================================
echo   Big Tech Prep - Choose how to start the server
echo ============================================================
echo.
echo   1. PC only            (localhost - safest on public Wi-Fi)
echo   2. PC + Phone         (same Wi-Fi / home network)
echo   3. PC + Phone         (anywhere / outside home Wi-Fi)
echo.
choice /c 123 /n /m "Press 1, 2, or 3: "

if errorlevel 3 goto remote
if errorlevel 2 goto mobile
goto local

:local
echo.
start "" http://localhost:4321
node app\server.js
goto end

:mobile
echo.
start "" http://localhost:4321
node app\server.js --mobile
goto end

:remote
echo.
start "" http://localhost:4321
node app\server.js --remote
goto end

:end
pause
