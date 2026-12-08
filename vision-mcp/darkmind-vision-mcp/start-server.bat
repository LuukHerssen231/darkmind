@echo off
setlocal EnableDelayedExpansion

:: DARKMIND Vision MCP — persistent launcher with auto-restart
:: Runs the Streamable HTTP server in a loop so it keeps working
:: after crashes, VS Code close, and (with install-persistence.ps1) after reboot.

set "NODE_EXE=C:\Users\Exostrider\AppData\Local\pi-node\current\node.exe"
set "SERVER_SCRIPT=D:\AI_Projects\DARKMIND\DARKMIND_MAIN\vision-mcp\darkmind-vision-mcp\src\index.cjs"
set "LOG_FILE=D:\AI_Projects\DARKMIND\DARKMIND_MAIN\vision-mcp\darkmind-vision-mcp\server.log"

:: Fallback to PATH node if the pi-node path is missing
if not exist "%NODE_EXE%" set "NODE_EXE=node"

echo [%date% %time%] ===== DARKMIND Vision MCP launcher started ===== >> "%LOG_FILE%"

:restart
echo [%date% %time%] Starting DARKMIND Vision MCP server (http://127.0.0.1:8083/mcp)... >> "%LOG_FILE%"
"%NODE_EXE%" "%SERVER_SCRIPT%" >> "%LOG_FILE%" 2>&1
set "EXIT_CODE=%ERRORLEVEL%"
echo [%date% %time%] Server exited with code %EXIT_CODE%. Restarting in 3 seconds... >> "%LOG_FILE%"
timeout /t 3 /nobreak >nul
goto restart
