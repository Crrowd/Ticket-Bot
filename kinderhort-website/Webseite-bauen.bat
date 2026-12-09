@echo off
rem Webseite bauen per Doppelklick (Windows)
cd /d "%~dp0"
chcp 65001 >nul
set PYTHONIOENCODING=utf-8
where py >nul 2>nul
if %errorlevel%==0 (py build.py --oeffnen) else (python build.py --oeffnen)
echo.
echo Fertig. Bitte die Meldungen oben lesen.
pause
