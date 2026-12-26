; Sydra Windows installer (NSIS).
; Build order on Windows (or in GitHub Actions, windows-latest):
;   1. windows\build_windows.bat   (creates ..\dist\sydra.exe, logo embedded)
;   2. makensis windows\sydra-installer.nsi   (creates SydraSetup.exe here)
; The installer puts sydra.exe + examples in Program Files and adds the
; install folder to the user's PATH automatically, so `sydra --version`
; works in any NEW terminal, like Python. Uninstall removes the PATH entry.
; End users need NO Python: sydra.exe is a standalone PyInstaller build.

!include "MUI2.nsh"
!include "LogicLib.nsh"
!include "StrFunc.nsh"
${StrStr}
${UnStrRep}

!define APPNAME "Sydra"
!define APPVERSION "0.1.0"
!define PUBLISHER "Md. Sajedur Rahman"

Name "${APPNAME} ${APPVERSION}"
OutFile "SydraSetup.exe"
InstallDir "$PROGRAMFILES64\Sydra"
InstallDirRegKey HKLM "Software\${APPNAME}" "InstallDir"
RequestExecutionLevel admin
SetCompressor /SOLID lzma
BrandingText "Sydra ${APPVERSION} - by ${PUBLISHER}"

; Sydra logo (iris S, lime dot) on the installer, wizard and uninstaller
!define MUI_ICON "sydra.ico"
!define MUI_UNICON "sydra.ico"

!define MUI_ABORTWARNING
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_LICENSE "..\LICENSE"
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES
!define MUI_FINISHPAGE_TEXT "Sydra is installed and added to your PATH.$\r$\n$\r$\nOpen a NEW CMD or PowerShell and verify, like Python:$\r$\n$\r$\n    sydra --version$\r$\n$\r$\nThen try:$\r$\n$\r$\n    sydra repl$\r$\n    sydra run examples\hello.syd$\r$\n$\r$\n(examples are in the install folder)"
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "English"

Section "Sydra (required)" SecMain
  SectionIn RO
  SetOutPath "$INSTDIR"
  File "..\dist\sydra.exe"
  File "sydra.ico"
  File "..\README.md"
  File "..\LICENSE"
  SetOutPath "$INSTDIR\examples"
  File "..\examples\*.syd"
  File "..\examples\students.csv"
  SetOutPath "$INSTDIR\docs"
  File "..\docs\SYDRA_BOOK.md"

  ; Start-menu shortcuts, with the Sydra logo
  CreateDirectory "$SMPROGRAMS\Sydra"
  CreateShortcut "$SMPROGRAMS\Sydra\Sydra REPL.lnk" "$INSTDIR\sydra.exe" "repl" "$INSTDIR\sydra.ico"
  CreateShortcut "$SMPROGRAMS\Sydra\Uninstall Sydra.lnk" "$INSTDIR\Uninstall.exe" "" "$INSTDIR\sydra.ico"

  ; Add install dir to the user's PATH automatically (once only)
  ReadRegStr $0 HKCU "Environment" "Path"
  ${StrStr} $1 "$0" "$INSTDIR"
  ${If} $1 == ""
    ${If} $0 == ""
      WriteRegExpandStr HKCU "Environment" "Path" "$INSTDIR"
    ${Else}
      WriteRegExpandStr HKCU "Environment" "Path" "$0;$INSTDIR"
    ${EndIf}
  ${EndIf}
  SendMessage ${HWND_BROADCAST} ${WM_WININICHANGE} 0 "STR:Environment" /TIMEOUT=5000

  WriteRegStr HKLM "Software\${APPNAME}" "InstallDir" "$INSTDIR"
  WriteRegStr HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\${APPNAME}" "DisplayName" "${APPNAME} ${APPVERSION}"
  WriteRegStr HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\${APPNAME}" "DisplayVersion" "${APPVERSION}"
  WriteRegStr HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\${APPNAME}" "Publisher" "${PUBLISHER}"
  WriteRegStr HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\${APPNAME}" "DisplayIcon" "$INSTDIR\sydra.ico"
  WriteRegStr HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\${APPNAME}" "UninstallString" "$\"$INSTDIR\Uninstall.exe$\""
  WriteUninstaller "$INSTDIR\Uninstall.exe"
SectionEnd

Section "Uninstall"
  ; Remove our entry from the user's PATH
  ReadRegStr $0 HKCU "Environment" "Path"
  ${UnStrRep} $0 "$0" ";$INSTDIR" ""
  ${UnStrRep} $0 "$0" "$INSTDIR;" ""
  ${UnStrRep} $0 "$0" "$INSTDIR" ""
  WriteRegExpandStr HKCU "Environment" "Path" "$0"
  SendMessage ${HWND_BROADCAST} ${WM_WININICHANGE} 0 "STR:Environment" /TIMEOUT=5000

  Delete "$INSTDIR\sydra.exe"
  Delete "$INSTDIR\sydra.ico"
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
SectionEnd
