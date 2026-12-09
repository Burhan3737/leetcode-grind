@echo off
rem Double-click to open the Grind board in your browser.
cd /d "%~dp0"
rem First run: install the Claude Agent SDK that the Agent tab uses (everything else works without it).
if not exist "node_modules\@anthropic-ai\claude-agent-sdk" (
  echo Installing the Agent tab's one dependency. This happens once.
  call npm install --no-fund --no-audit
)
start "" http://localhost:4321
node app\server.js
