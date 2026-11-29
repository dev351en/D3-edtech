@echo off
setlocal
set "URL=https://d3v3ndra-classes.vercel.app/"
if not "%~1"=="" set "URL=%~1"
echo D3V3NDRA read-only browser audit for %URL%
python -m pip install playwright
if errorlevel 1 goto :error
python -m playwright install chromium
if errorlevel 1 goto :error
python "%~dp0test_live_site.py" --url "%URL%" --output "%~dp0results"
if errorlevel 1 echo Some tests could not run. Inspect results\audit-data.json.
echo Open results\AUTOMATED_RESULTS.md
pause
exit /b 0
:error
echo Setup failed. Check Python and internet access.
pause
exit /b 1
