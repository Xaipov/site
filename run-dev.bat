@echo off
setlocal

REM Resolve Python (prefer 3.11/3.12 for wheels)
set "PY_CMD=%LocalAppData%\Programs\Python\Python311\python.exe"
if not exist "%PY_CMD%" set "PY_CMD=py -3.11"
%PY_CMD% --version >nul 2>&1
if errorlevel 1 set "PY_CMD=py -3.12"
%PY_CMD% --version >nul 2>&1
if errorlevel 1 set "PY_CMD=python"
%PY_CMD% --version >nul 2>&1
if errorlevel 1 (
    echo Python not found. Install Python 3.11+ and ensure it is on PATH.
    pause
    exit /b 1
)

for /f "tokens=2 delims= " %%v in ('%PY_CMD% --version') do set "PY_VER=%%v"
for /f "tokens=1 delims=." %%a in ("%PY_VER%") do set "PY_MAJOR=%%a"
for /f "tokens=2 delims=." %%b in ("%PY_VER%") do set "PY_MINOR=%%b"
echo Using Python %PY_VER% (%PY_CMD%)
if %PY_MAJOR% GEQ 3 if %PY_MINOR% GEQ 14 (
    echo Detected Python %PY_VER%. Please use Python 3.12 or 3.11 so pydantic-core wheels are available.
    pause
    exit /b 1
)

REM Ensure Python venv
if not exist "backend\.venv" (
    echo Creating Python venv...
    %PY_CMD% -m venv backend\.venv
)

REM Verify venv Python version (must be 3.12 or 3.11); recreate if mismatched
for /f "tokens=2 delims= " %%v in ('backend\.venv\Scripts\python.exe --version') do set "VENV_VER=%%v"
for /f "tokens=1 delims=." %%a in ("%VENV_VER%") do set "VENV_MAJOR=%%a"
for /f "tokens=2 delims=." %%b in ("%VENV_VER%") do set "VENV_MINOR=%%b"
if not "%VENV_MAJOR%"=="3" goto recreate_venv
if not "%VENV_MINOR%"=="12" if not "%VENV_MINOR%"=="11" goto recreate_venv
goto venv_ready

:recreate_venv
echo Recreating venv with %PY_CMD% (was %VENV_VER%)...
rmdir /s /q backend\.venv
%PY_CMD% -m venv backend\.venv

:venv_ready

REM Activate venv and install backend deps
call "backend\.venv\Scripts\activate.bat"
python -m pip install --upgrade pip >nul
pip install -r backend\requirements.txt

REM Install root JS deps (for concurrently) if missing
if not exist "node_modules\.bin\concurrently.cmd" (
    echo Installing root JS deps...
    npm install
)

REM Install frontend deps if node_modules missing
if not exist "frontend\node_modules" (
    echo Installing frontend deps...
    npm install --prefix frontend
)

REM Copy env files if missing
if not exist "backend\.env" copy backend\.env.example backend\.env >nul
if not exist "frontend\.env" copy frontend\.env.example frontend\.env >nul

if not exist "logs" mkdir logs
set "DEV_LOG=logs\dev-%DATE:~6,4%-%DATE:~3,2%-%DATE:~0,2%_%TIME:~0,2%-%TIME:~3,2%.log"
set "DEV_LOG=%DEV_LOG: =0%"

echo Starting dev servers (API on 4000, Web on 5173)...
echo Logging to %DEV_LOG%
powershell -NoLogo -Command "npm run dev 2>&1 | Tee-Object -FilePath '%DEV_LOG%'"
echo Dev servers stopped. Type STOP to close this window.
:wait_stop
set /p EXIT_CMD=>> 
if /I "%EXIT_CMD%"=="STOP" goto end_script
goto wait_stop

:end_script
endlocal
