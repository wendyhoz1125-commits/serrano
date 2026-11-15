@echo off
cd /d "%~dp0"
if not exist out\index.html (
  echo Compilando el sitio por primera vez...
  call pnpm build
)
node ver-sitio.mjs
pause
