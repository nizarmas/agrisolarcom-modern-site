@echo off
setlocal
chcp 65001 >nul
cd /d "%~dp0"

where py >nul 2>nul
if %errorlevel%==0 (
  py serve.py
  goto :end
)

where python >nul 2>nul
if %errorlevel%==0 (
  python serve.py
  goto :end
)

echo Python was not found. Install from https://www.python.org/downloads/
pause

:end
endlocal
