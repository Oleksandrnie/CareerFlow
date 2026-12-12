@echo off
setlocal
if defined PYTHON_BIN goto explicit
where py >nul 2>nul
if errorlevel 1 goto fallback
py -3 "%~dp0setup\bootstrap.py" %*
goto done
:fallback
python "%~dp0setup\bootstrap.py" %*
goto done
:explicit
"%PYTHON_BIN%" "%~dp0setup\bootstrap.py" %*
:done
exit /b %errorlevel%
