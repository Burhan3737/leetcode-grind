@echo off
rem Double-click to open the Grind board in your browser.
cd /d "%~dp0"
start "" http://localhost:4321
node app\server.js
