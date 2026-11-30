@echo off
setlocal
cd /d "%~dp0"
title Texas Hold'em Poker Server

rem Prefer the bundled portable Python so nothing needs to be installed.
set "PY=%~dp0python\python.exe"
if not exist "%PY%" (
    where python >nul 2>nul
    if errorlevel 1 (
        echo [ERROR] Portable Python not found in "%~dp0python" and no system Python installed.
        pause
        exit /b 1
    )
    set "PY=python"
)

"%PY%" -u "%~dp0server.py" %*
echo.
echo Server stopped.
endlocal
