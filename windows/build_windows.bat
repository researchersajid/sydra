@echo off
REM ============================================================
REM  Build sydra.exe (standalone, no Python needed to RUN it)
REM  and, if NSIS is installed, SydraSetup.exe (the installer).
REM
REM  Run this ON WINDOWS, from the unzipped "sydra" folder
REM  (the folder containing sydra.py), or from its windows\
REM  subfolder. One-time needs on the BUILD machine only:
REM    - Python 3.10+  (https://www.python.org/downloads/)
REM      tick "Add python.exe to PATH" during install
REM    - Optional: NSIS (https://nsis.sourceforge.io/Download)
REM      for the SydraSetup.exe installer
REM  People who download the finished sydra.exe / installer
REM  need NO Python at all.
REM ============================================================
setlocal
cd /d "%~dp0"
if exist "..\sydra.py" cd ..
if not exist "sydra.py" (
  echo ERROR: sydra.py not found. Run this from the unzipped sydra folder.
  pause
  exit /b 1
)

echo [1/4] Installing PyInstaller (build tool only)...
py -m pip install --upgrade pyinstaller
if errorlevel 1 (
  echo ERROR: pip failed. Is Python 3 installed and on PATH?
  pause
  exit /b 1
)

echo [2/4] Building dist\sydra.exe ...
py -m PyInstaller --onefile --name sydra ^
  --icon windows\sydra.ico ^
  --hidden-import sydra_repl --hidden-import sydra ^
  --add-data "packages;packages" ^
  sydra.py
if errorlevel 1 (
  echo ERROR: PyInstaller build failed.
  pause
  exit /b 1
)

echo [3/4] Smoke test...
dist\sydra.exe --version
dist\sydra.exe run examples\hello.syd
if errorlevel 1 (
  echo ERROR: sydra.exe built but the hello example failed.
  pause
  exit /b 1
)
echo     Expected output above: Hello, Ayesha from Dhaka! / 42

echo [4/4] Building installer SydraSetup.exe (needs NSIS)...
where makensis >nul 2>nul
if errorlevel 1 (
  echo     NSIS not found - skipping installer.
  echo     dist\sydra.exe alone is already a complete download:
  echo     people can run it directly, no install, no Python.
  echo     For a proper installer, install NSIS then re-run this file,
  echo     or compile windows\sydra-installer.nsi with NSIS.
) else (
  makensis windows\sydra-installer.nsi
  if errorlevel 1 (
    echo ERROR: NSIS installer build failed.
    pause
    exit /b 1
  )
  echo     Installer ready: windows\SydraSetup.exe
)

echo.
echo DONE. Upload dist\sydra.exe and/or windows\SydraSetup.exe
echo as the Windows download.
pause
endlocal
