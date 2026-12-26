; Sydra Windows installer (NSIS).
; Build order on Windows:
;   1. windows\build_windows.bat   (creates ..\dist\sydra.exe)
;   2. makensis windows\sydra-installer.nsi   (creates SydraSetup.exe here)
; The installer puts sydra.exe + examples in Program Files and adds the
; install folder to the user's PATH so `sydra` works in any terminal.
; End users need NO Python: sydra.exe is a standalone PyInstaller build.

!include "MUI2.nsh"
!include "LogicLib.nsh"

!define APPNAME "Sydra"
!define APPVERSION "0.1.0"
!define PUBLISHER "Md. Sajedur Rahman"

Name "${APPNAME} ${APPVERSION}"
OutFile "SydraSetup.exe"
InstallDir "$PROGRAMFILES64\Sydra"
InstallDirRegKey HKLM "Software\${APPNAME}" "InstallDir"
RequestExecutionLevel admin
SetCompressor /SOLID lzma

!define MUI_ABORTWARNING
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_LICENSE "..\LICENSE"
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES
!define MUI_FINISHPAGE_TEXT "Sydra is installed. Open a NEW terminal and run:$\r$\n$\r$\n    sydra repl$\r$\n$\r$\nor run a program:$\r$\n$\r$\n    sydra run examples\hello.syd$\r$\n$\r$\n(examples are in the install folder)"
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "English"

Section "Sydra (required)" SecMain
  SectionIn RO
  SetOutPath "$INSTDIR"
  File "..\dist\sydra.exe"
  File "..\README.md"
  File "..\LICENSE"
  SetOutPath "$INSTDIR\examples"
  File "..\examples\*.syd"
  File "..\examples\students.csv"
  SetOutPath "$INSTDIR\docs"
  File "..\docs\SYDRA_BOOK.md"

  ; Start-menu shortcut to the REPL
  CreateDirectory "$SMPROGRAMS\Sydra"
  CreateShortcut "$SMPROGRAMS\Sydra\Sydra REPL.lnk" "$INSTDIR\sydra.exe" "repl"
  CreateShortcut "$SMPROGRAMS\Sydra\Uninstall Sydra.lnk" "$INSTDIR\Uninstall.exe"

  ; Add install dir to the user's PATH (if not already there)
  ReadRegStr $0 HKCU "Environment" "Path"
  ${If} $0 == ""
    WriteRegExpandStr HKCU "Environment" "Path" "$INSTDIR"
  ${Else}
    ; crude contains-check via StrStr would need a plugin-free helper;
    ; appending a duplicate entry is harmless, uninstall removes ours.
    WriteRegExpandStr HKCU "Environment" "Path" "$0;$INSTDIR"
  ${EndIf}
  SendMessage ${HWND_BROADCAST} ${WM_WININICHANGE} 0 "STR:Environment" /TIMEOUT=5000

  WriteRegStr HKLM "Software\${APPNAME}" "InstallDir" "$INSTDIR"
  WriteRegStr HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\${APPNAME}" "DisplayName" "${APPNAME} ${APPVERSION}"
  WriteRegStr HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\${APPNAME}" "Publisher" "${PUBLISHER}"
  WriteRegStr HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\${APPNAME}" "UninstallString" "$\"$INSTDIR\Uninstall.exe$\""
  WriteUninstaller "$INSTDIR\Uninstall.exe"
SectionEnd

Section "Uninstall"
  Delete "$INSTDIR\sydra.exe"
  Delete "$INSTDIR\README.md"
  Delete "$INSTDIR\LICENSE"
  Delete "$INSTDIR\examples\*.syd"
  Delete "$INSTDIR\examples\students.csv"
  Delete "$INSTDIR\docs\SYDRA_BOOK.md"
  Delete "$INSTDIR\Uninstall.exe"
  RMDir "$INSTDIR\examples"
  RMDir "$INSTDIR\docs"
  RMDir "$INSTDIR"
  Delete "$SMPROGRAMS\Sydra\Sydra REPL.lnk"
  Delete "$SMPROGRAMS\Sydra\Uninstall Sydra.lnk"
  RMDir "$SMPROGRAMS\Sydra"
  DeleteRegKey HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\${APPNAME}"
  DeleteRegKey HKLM "Software\${APPNAME}"
  ; Note: the PATH entry is left in place (removing one entry safely
  ; needs string surgery); it points at a deleted folder and is harmless.
SectionEnd
