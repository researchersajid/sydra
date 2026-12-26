# Build sydra.exe (standalone) and, if NSIS is installed, SydraSetup.exe.
# Run ON WINDOWS from the unzipped "sydra" folder (containing sydra.py):
#   powershell -ExecutionPolicy Bypass -File windows\build_windows.ps1
# Build machine needs Python 3.10+ on PATH; end users need no Python.
$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot
if (Test-Path "..\sydra.py") { Set-Location .. }
if (-not (Test-Path "sydra.py")) { throw "sydra.py not found - run from the unzipped sydra folder." }

Write-Host "[1/4] Installing PyInstaller (build tool only)..."
py -m pip install --upgrade pyinstaller

Write-Host "[2/4] Building dist\sydra.exe ..."
py -m PyInstaller --onefile --name sydra `
  --icon windows\sydra.ico `
  --hidden-import sydra_repl --hidden-import sydra `
  --add-data "packages;packages" `
  sydra.py

Write-Host "[3/4] Smoke test (expect: Hello, Ayesha from Dhaka! / 42)..."
.\dist\sydra.exe --version
.\dist\sydra.exe run examples\hello.syd

Write-Host "[4/4] Building installer SydraSetup.exe (needs NSIS)..."
if (Get-Command makensis -ErrorAction SilentlyContinue) {
  makensis windows\sydra-installer.nsi
  Write-Host "Installer ready: windows\SydraSetup.exe"
} else {
  Write-Host "NSIS not found - skipping installer. dist\sydra.exe alone is a complete download."
}
Write-Host "DONE. Upload dist\sydra.exe and/or windows\SydraSetup.exe as the Windows download."
