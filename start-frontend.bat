@echo off
chcp 65001 >nul
setlocal
set "NODE_HOME=%USERPROFILE%\.workbuddy\binaries\node\versions\22.22.2-3"
if exist "%NODE_HOME%\node.exe" set "PATH=%NODE_HOME%;%PATH%"
where node >nul 2>&1
if errorlevel 1 goto neednode
where npm >nul 2>&1
if errorlevel 1 goto neednode
cd /d "%~dp0frontend"
if not exist "node_modules" (
  echo [RBAC] node_modules not found, installing locked dependencies ...
  call npm ci --no-audit --no-fund
  if errorlevel 1 goto fail
)
if not exist "node_modules\vite\bin\vite.js" goto fail
echo [RBAC] frontend dev server starting on http://localhost:5173
node "node_modules\vite\bin\vite.js" --port 5173 --strictPort
goto end

:neednode
echo [RBAC] Node.js 20 or newer and npm are required.
goto fail

:fail
echo [RBAC] frontend failed to start.
pause

:end
endlocal
