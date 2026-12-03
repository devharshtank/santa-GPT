@echo off
rem Typecheck, then call the recommend API. Writes results to check.txt.
cd /d %~dp0..
node node_modules\typescript\bin\tsc --noEmit -p . > check.txt 2>&1
echo TSC_EXIT=%ERRORLEVEL% >> check.txt
powershell -NoProfile -ExecutionPolicy Bypass -File scripts\smoke.ps1 >> check.txt 2>&1
echo DONE >> check.txt
