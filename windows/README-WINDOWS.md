# Sydra on Windows — .exe and installer

## For people downloading Sydra (no Python needed)

Once built (below), there are two Windows downloads:

- **`SydraSetup.exe`** — the installer. Run it, click through, then open a
  **new** terminal and type `sydra repl`, or `sydra run examples\hello.syd`.
  It installs to `C:\Program Files\Sydra` and adds that folder to your PATH.
- **`sydra.exe`** — the standalone program alone. No install: download it,
  put it anywhere, run `sydra.exe run yourprogram.syd` or `sydra.exe repl`.
  It bundles the Sydra engine, REPL and the SydraPandas/NumPy/JSON packages.

Neither needs Python installed. (SmartScreen may warn about an unsigned
program from an unknown publisher — that is expected for a small free
project without a paid code-signing certificate; choose "More info →
Run anyway" only if you got the file from the official Sydra page.)

## Building them (one step, on a Windows machine)

A Windows `.exe` must be built on Windows — PyInstaller does not
cross-compile, and this release was packaged on Linux, where the Linux
executable was built and tested instead. On any Windows PC:

1. Install Python 3.10+ from python.org (tick "Add python.exe to PATH").
   Python is needed only to *build*; people running `sydra.exe` don't need it.
2. Optional, for the installer: install NSIS from nsis.sourceforge.io.
3. Unzip `sydra-source.zip`, open the `sydra` folder, and double-click
   `windows\build_windows.bat`
   (or run `powershell -ExecutionPolicy Bypass -File windows\build_windows.ps1`).

The script installs PyInstaller, builds `dist\sydra.exe`, smoke-tests it
with `examples\hello.syd` (expect `Hello, Ayesha from Dhaka!` then `42`),
and — if NSIS is present — compiles `windows\SydraSetup.exe` from
`sydra-installer.nsi`. Upload those two files as the Windows download.

Expected size: roughly 9–12 MB for `sydra.exe` (the Linux build of the
same engine is 9.0 MB), similar for the installer.

## Honest status

- The Linux executable in this release was built and tested end-to-end
  (hello example, REPL, bundled packages, `--safe`, native compile).
- The Windows build script and installer script use the identical
  PyInstaller recipe, but they have **not yet been run on Windows** —
  the first run on a Windows machine is the real test. If anything
  fails there, the error message from the script says which step.
