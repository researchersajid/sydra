# Sydra Changelog

Every update gets written release notes here, on the day it ships.
Previous versions are never deleted — they stay downloadable from their
GitHub release tag (`https://github.com/researchersajid/sydra/releases`),
so records are never lost.

Version scheme: `0.1.0 -> 0.1.1 -> 0.1.2 ...` — small fixes and
additions bump the last number, new features the middle one, and
`1.0.0` comes when Sydra is ready.

Honesty rule: an item is listed under a version only when it is
actually in that release. Work still in progress is marked as such and
is not downloadable until it is verified. Website-only changes are
tracked separately at the bottom so language version numbers stay
truthful. This file mirrors `lib/releases.ts`, which powers
https://sydra-lang.vercel.app/releases — update both together.

## [0.1.1] — in progress

Being built now. These items move into the 0.1.1 release notes only
when each one is verified working — nothing here is downloadable yet.

- Windows: `SydraSetup.exe` installer with the Sydra logo, automatic
  PATH entry, Start-menu shortcut and uninstaller (built on GitHub's
  Windows machine).
- Windows one-line install in PowerShell:
  `irm https://sydra-lang.vercel.app/install.ps1 | iex`
- Package manager, uv-style: `sydra add pandas` downloads SydraPandas
  from the online registry (checksum-verified), then
  `import sydrapandas as pd;` works.
- Built-in libraries (math, random, time, json, statistics, datetime)
  documented separately from installable packages.

## [0.1.0] — 2026-12-26

First public release. Sydra goes public: the language, the website,
the tutorial and the playground — free and open source (MIT), by
Md. Sajedur Rahman.

- The language: Python's ease, JavaScript's flow and Dart's structure
  in one syntax — typed and untyped together, null safety, classes,
  template strings, comprehensions.
- Interpreter + interactive REPL + native compiler (`.syd` -> C ->
  standalone executable, no Python needed for compiled programs).
- Bundled packages: SydraPandas (data tables), SydraNumPy (arrays),
  SydraJSON.
- `sydra --version` prints the installed version, like Python — check
  your install from any terminal.
- Linux: standalone executable, no Python needed. One-line install for
  Linux/macOS:
  `curl -fsSL https://sydra-lang.vercel.app/install.sh | sh`
  (checksum-verified, adds Sydra to PATH).
- Source zip (about 147 KB): engine, REPL, examples, packages,
  install scripts.
- Safe mode (`--safe`) for running semi-trusted code: import allowlist,
  file access confined to the working folder.
- Honest limits, stated plainly: interpreted Sydra is not faster than
  Python today, multiple inheritance and true async are not in this
  release, macOS is untested on a real Mac, and there is no debugger
  yet.

Downloads: https://sydra-lang.vercel.app/download ·
GitHub release: https://github.com/researchersajid/sydra/releases/tag/v0.1.0

## Website updates

Changes to the website only, kept separate from the language version.

### 2026-12-26

- Site launched at https://sydra-lang.vercel.app: homepage, 14-chapter
  tutorial, playground, English documentation, downloads.
- Rebuilt with the latest stack: Next.js 16, React 19, TypeScript,
  Tailwind CSS 4 and Motion.
- Light theme by default, with dark and system options behind a small
  theme icon.
- Playground is a real IDE-style editor: syntax colours, line numbers,
  autocomplete with indentation help — and Run executes the real Sydra
  engine in your browser (safe mode).
- Homepage: short Mac-window code demo (less code, clear result),
  Python/JavaScript/Dart light streams flowing into a growing Sydra,
  interactive why-cards.
- OS- and architecture-aware download: Windows visitors see the
  Windows download first, Linux visitors the Linux one, with the
  bit/architecture labelled.
- Install terminal card with Linux/macOS/Windows tabs and copy buttons
  beside each command.
- Releases page: current version, written notes for every update, and
  previous versions kept downloadable.
