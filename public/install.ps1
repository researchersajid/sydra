# Sydra one-line installer for Windows (PowerShell).
#
#   irm https://sydra-lang.vercel.app/install.ps1 | iex
#
# Downloads SydraSetup.exe and runs it. The installer puts Sydra in
# Program Files, adds it to your PATH automatically, and needs no Python.
# Open a NEW terminal afterwards and check:  sydra --version
#
# Silent install (no wizard): download this file and run
#   .\install.ps1 -Silent
param([switch]$Silent)

$ErrorActionPreference = "Stop"
$urls = @(
    "https://github.com/researchersajid/sydra/releases/latest/download/SydraSetup.exe",
    "https://sydra-lang.vercel.app/SydraSetup.exe"
)
$dest = Join-Path $env:TEMP "SydraSetup.exe"

Write-Host "Downloading SydraSetup.exe ..."
$downloaded = $false
foreach ($url in $urls) {
    try {
        Invoke-WebRequest -Uri $url -OutFile $dest -UseBasicParsing
        if ((Test-Path $dest) -and (Get-Item $dest).Length -gt 100000) {
            $downloaded = $true
            Write-Host "Downloaded from $url ($([math]::Round((Get-Item $dest).Length / 1MB, 1)) MB)"
            break
        }
    } catch {
        Write-Host "  not available: $url"
    }
}
if (-not $downloaded) {
    Write-Host ""
    Write-Host "ERROR: SydraSetup.exe is not published yet." -ForegroundColor Red
    Write-Host "The Windows installer is built by GitHub Actions; once the first"
    Write-Host "release exists this command will work. Until then, download the"
    Write-Host "source zip from https://sydra-lang.vercel.app/download"
    exit 1
}

Write-Host "Starting the Sydra installer (logo wizard; it adds sydra to PATH) ..."
if ($Silent) {
    $p = Start-Process -FilePath $dest -ArgumentList "/S" -Wait -PassThru
} else {
    $p = Start-Process -FilePath $dest -Wait -PassThru
}
if ($p.ExitCode -ne 0) {
    Write-Host "Installer exited with code $($p.ExitCode)." -ForegroundColor Yellow
    exit $p.ExitCode
}

Write-Host ""
Write-Host "Sydra installed. Open a NEW CMD or PowerShell and verify:" -ForegroundColor Green
Write-Host "    sydra --version"
Write-Host "    sydra repl"
