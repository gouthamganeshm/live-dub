@echo off
rem Starts the dubbing studio. The first time, it also installs what it needs into the .venv folder.
title Live Dub studio
cd /d "%~dp0"
if not exist .venv\Scripts\python.exe (
  echo Preparing for the first time, this takes a minute...
  py -3 -m venv .venv 2>nul || python -m venv .venv
)
if not exist .venv\Scripts\python.exe (
  echo Python was not found. Install Python 3.12 or newer from https://www.python.org/downloads/ and try again.
  pause
  exit /b 1
)
.venv\Scripts\python -m pip install -q --disable-pip-version-check -r voice\requirements.txt
if errorlevel 1 (
  echo The installation failed. See the message above.
  pause
  exit /b 1
)
.venv\Scripts\python voice\bridge.py %*
pause
