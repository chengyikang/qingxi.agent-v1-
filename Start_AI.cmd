@echo off
setlocal
cd /d "%~dp0"
where python >nul 2>&1
if errorlevel 1 goto pylauncher
python -X utf8 start_ai.py
goto finish
:pylauncher
py -3 -X utf8 start_ai.py
:finish
if errorlevel 1 pause
endlocal
