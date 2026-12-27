@echo off
cd /d "%~dp0"
where node >nul 2>nul || (echo Install Node.js 24 LTS first. & pause & exit /b 1)
if not exist node_modules\.package-lock.json call npm ci --no-audit --no-fund
if errorlevel 1 goto fail
if not exist pages.json goto prepare
if not exist syllabus.pdf goto prepare
if exist model.gguf goto serve
:prepare
node setup.mjs
if errorlevel 1 goto fail
:serve
node server.mjs
:fail
pause
